"use server";

import { after } from "next/server";
import { stampMilestone } from "@/lib/analytics/visitor";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { notify, firstName } from "@/lib/notify";
import { KENNEL, contactLines, licenceLine, publicPhone } from "@/lib/kennel";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { buildPuppyPackPdf } from "@/lib/puppy-pack-pdf";
import {
  contactMethodLabel,
  deliveryLabel,
  homeTypeLabel,
  paymentMethodLabel,
  puppyPackSchema,
  timelineLabel,
} from "@/lib/puppy-pack-schema";
import { DELIVERY_STATES } from "@/lib/locations";
import { DEPOSIT_PERCENT, depositFor } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { guardValues } from "@/lib/security";
import { paymentSafetyText } from "@/lib/payment-safety";
import { puppyRequestInvoice, enquiryNumber } from "@/lib/invoice/build";
import { buyerThreadId, postInvoiceToThread } from "@/lib/invoice/deliver";
import { invoicePhoto } from "@/lib/invoice/render";

/** The form's timeline values cannot be Prisma enum members (they start with
 *  a digit), so they are mapped rather than shared. */
const TIMELINE_TO_DB = {
  ASAP: "ASAP",
  "1_3_MONTHS": "MONTHS_1_3",
  "3_6_MONTHS": "MONTHS_3_6",
  JUST_LOOKING: "JUST_LOOKING",
} as const;

export type PuppyPackState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> }
  | { status: "success"; message: string; emailed: boolean };

/**
 * Handles the short enquiry form at the bottom of a puppy page.
 *
 * Builds the branded PDF pack for the puppy in question, emails it to the
 * buyer, and notifies the kennel inbox with the buyer's answers so we can
 * call them. The buyer's copy is the sales asset; ours is the lead.
 */
export async function requestPuppyPack(
  _prev: PuppyPackState,
  formData: FormData,
): Promise<PuppyPackState> {
  // The pack and both emails print the licence, phone and address.
  await Promise.all([refreshKennelSettings(), refreshBreedPrograms()]);
  const raw = {
    petSlug: formData.get("petSlug"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    postalCode: formData.get("postalCode"),
    preferredContact: formData.get("preferredContact") ?? "CALL",
    addressLine1: formData.get("addressLine1") ?? "",
    addressLine2: formData.get("addressLine2") ?? "",
    city: formData.get("city") ?? "",
    state: formData.get("state") ?? "",
    deliveryMethod: formData.get("deliveryMethod"),
    paymentMethod: formData.get("paymentMethod"),
    isAdult: formData.get("isAdult") === "on",
    homeType: formData.get("homeType"),
    hoursAlone: formData.get("hoursAlone"),
    hasOtherPets: formData.get("hasOtherPets") === "on",
    otherPetsDetail: formData.get("otherPetsDetail") ?? "",
    hasChildren: formData.get("hasChildren") === "on",
    childrenAges: formData.get("childrenAges") ?? "",
    ownedBreedBefore: formData.get("ownedBreedBefore") === "on",
    timeline: formData.get("timeline"),
    message: formData.get("message") ?? "",
    acknowledgedBreedRealities:
      formData.get("acknowledgedBreedRealities") === "on",
    paymentPlan: formData.get("paymentPlan") ?? "DEPOSIT",
    website: formData.get("website") ?? "",
  };

  const parsed = puppyPackSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors,
    };
  }

  const values = parsed.data;
  // Only states we actually deliver to (the same list as the state pages).
  if (!DELIVERY_STATES.some((s) => s.abbr === values.state)) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: { state: "We don't deliver to that state yet" },
    };
  }

  // Honeypot: pretend it worked so bots do not learn anything.
  if (values.website) {
    return {
      status: "success",
      message: "Thanks — check your inbox shortly.",
      emailed: false,
    };
  }

  // Same protection as every other public form: bot check + rate limit.
  // Each request builds a PDF and sends two emails, so it is worth abusing.
  const guard = await guardValues(
    "",
    formData.get("cf-turnstile-response") as string | null,
    { scope: "puppy-pack", limit: { max: 5, window: "1h" } },
  );
  if (!guard.ok) return { status: "error", message: guard.message };

  const pet = await db.pet.findUnique({
    where: { slug: values.petSlug },
    include: { media: { orderBy: { sortOrder: "asc" } } },
  });

  if (!pet) {
    return {
      status: "error",
      message: "We could not find that puppy. Please refresh and try again.",
    };
  }
  if (pet.status !== "AVAILABLE") {
    return {
      status: "error",
      message: `${pet.name} has just been reserved by another family. Have a look at the other puppies available now.`,
    };
  }

  const photo =
    pet.media.find((m) => m.type === "PHOTO" && m.isPrimary) ??
    pet.media.find((m) => m.type === "PHOTO");

  // Record the lead BEFORE attempting delivery. Email is a nice-to-have; an
  // enquiry we told the visitor we had, then lost because a provider key was
  // missing, is not recoverable.
  let enquiryId: string | null = null;
  try {
    const enquiry = await db.puppyEnquiry.create({
      data: {
        petId: pet.id,
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        postalCode: values.postalCode,
        addressLine1: values.addressLine1,
        addressLine2: values.addressLine2 || null,
        city: values.city,
        state: values.state,
        preferredContact: values.preferredContact,
        deliveryMethod: values.deliveryMethod,
        paymentMethod: values.paymentMethod,
        isAdult: values.isAdult,
        homeType: values.homeType,
        hoursAlone: values.hoursAlone,
        hasOtherPets: values.hasOtherPets,
        otherPetsDetail: values.otherPetsDetail || null,
        hasChildren: values.hasChildren,
        childrenAges: values.childrenAges || null,
        ownedBreedBefore: values.ownedBreedBefore,
        timeline: TIMELINE_TO_DB[values.timeline],
        message: values.message || null,
        acknowledgedRealities: values.acknowledgedBreedRealities,
        paymentPlan: values.paymentPlan,
      },
      select: { id: true },
    });
    enquiryId = enquiry.id;
    await stampMilestone("enquiry", values.email);
  } catch (err) {
    // A failed write must not cost us the sale, but we should never claim to
    // have the enquiry when neither the database nor an inbox holds it.
    console.error("[puppy-pack] could not record enquiry", err);
  }

  notify({
    title: `New puppy enquiry — ${pet.name} (${pet.breedPrimary ?? "puppy"})`,
    message: `${firstName(values.fullName)} · timeline: ${values.timeline}${
      enquiryId ? "" : "\n⚠ NOT saved to the database — check the kennel inbox"
    }`,
    tags: ["dog"],
    priority: 5,
    path: "/admin/enquiries",
  });

  // Built after the lead is saved: a PDF failure used to return before the
  // write, losing the enquiry entirely. Now the lead is kept and the kennel
  // is still notified (without the attachment) so someone can follow up.
  let pdf: Uint8Array | null = null;
  try {
    pdf = await buildPuppyPackPdf(
      {
        slug: pet.slug,
        name: pet.name,
        breedPrimary: pet.breedPrimary,
        sex: pet.sex,
        color: pet.color,
        ageMonths: pet.ageMonths,
        weightLbs: pet.weightLbs ? String(pet.weightLbs) : null,
        adoptionFeeCents: pet.adoptionFeeCents,
        microchipId: pet.microchipId,
        bio: pet.bio,
        temperamentNotes: pet.temperamentNotes,
        status: pet.status,
        photoUrl: photo?.url ?? null,
      },
      values,
    );
  } catch (err) {
    console.error("[puppy-pack] PDF build failed", err);
  }

  const filename = `${KENNEL.name}-${pet.name}-puppy-pack.pdf`;
  const attachments = pdf ? [{ filename, content: Buffer.from(pdf) }] : [];
  const breed = pet.breedPrimary ?? "puppy";

  // No PDF means no buyer email: a "your pack is attached" email with nothing
  // attached is worse than a call from us.
  const buyerResult = pdf
    ? await sendEmail({
        to: values.email,
        subject: `${pet.name} — your ${breed} information pack`,
        html: buyerHtml(pet.name, breed, values.fullName),
        text: buyerText(pet.name, breed, values.fullName),
        replyTo: KENNEL.inboxEmail,
        attachments,
      })
    : { sent: false };

  // Our copy. Never blocks the buyer's result.
  await sendEmail({
    to: KENNEL.inboxEmail,
    subject: `${pdf ? "New enquiry" : "New enquiry (PDF FAILED — send the pack by hand)"} — ${pet.name} (${breed}) — ${values.fullName}`,
    html: kennelHtml(pet.name, breed, pet.adoptionFeeCents, values),
    text: kennelText(pet.name, breed, values),
    replyTo: values.email,
    attachments,
  });

  /* The invoice goes into the buyer's own chat, where they can reply. The
     thread is resolved now (it reads this browser's cookie); the image is
     rendered after the response so the buyer is not kept waiting. */
  if (enquiryId && pet.adoptionFeeCents > 0) {
    // If this enquirer already has an account, bind the thread to it so their
    // enquiry invoice follows them to another device once verified. We do NOT
    // create an account here — an enquiry is not a checkout.
    const account = await db.user
      .findUnique({ where: { email: values.email.toLowerCase() }, select: { id: true } })
      .catch(() => null);
    const threadId = await buyerThreadId({
      name: values.fullName,
      email: values.email,
      userId: account?.id ?? null,
    });
    if (threadId) {
      const savedId = enquiryId;
      await db.puppyEnquiry
        .update({ where: { id: savedId }, data: { chatThreadId: threadId } })
        .catch((err) => console.error("[puppy-pack] could not link chat thread", err));
      const petForInvoice = {
        name: pet.name,
        breedPrimary: pet.breedPrimary,
        sex: pet.sex,
        color: pet.color,
        ageMonths: pet.ageMonths,
        microchipId: pet.microchipId,
      };
      after(async () => {
        const data = puppyRequestInvoice({
          plan: values.paymentPlan,
          delivery: values.deliveryMethod,
          paymentMethod: values.paymentMethod,
          enquiryId: savedId,
          createdAt: new Date(),
          pet: petForInvoice,
          priceCents: pet.adoptionFeeCents,
          photo: await invoicePhoto(photo?.url),
          buyer: {
            name: values.fullName,
            email: values.email,
            phone: values.phone,
            postalCode: values.postalCode,
            address: addressLines(values),
          },
        });
        await postInvoiceToThread({
          threadId,
          data,
          fileName: `invoice-${enquiryNumber(savedId)}.png`,
          adminPath: "/admin/enquiries",
          message:
            `Thank you, ${values.fullName.split(" ")[0]}! Here is your invoice for ${pet.name}. ` +
            `Nothing is due yet: the next step is a short video call so you can meet ${pet.name}. ` +
            `Ask us anything right here.`,
        });
      });
    }
  }

  if (enquiryId && buyerResult.sent) {
    await db.puppyEnquiry
      .update({ where: { id: enquiryId }, data: { packEmailed: true } })
      .catch(() => undefined);
  }

  // If neither the database nor an inbox took it, saying "we have your
  // enquiry" would be a lie — send them to the phone instead.
  if (!enquiryId && !buyerResult.sent) {
    return {
      status: "error",
      message:
        `We could not record your enquiry just now. Please ${publicPhone() ? `call us on ${publicPhone()}` : `email ${KENNEL.inboxEmail}`} ` +
        `and we will send ${pet.name}'s pack straight over.`,
    };
  }

  return {
    status: "success",
    emailed: buyerResult.sent,
    message: buyerResult.sent
      ? `Sent. ${pet.name}'s pack is on its way to ${values.email} — check spam if it has not arrived in ten minutes.`
      : `Got it. We have your enquiry about ${pet.name} and will be in touch within one working day.`,
  };
}

// --- Email bodies ---------------------------------------------------------

function buyerText(petName: string, breed: string, buyerName: string) {
  return `Hi ${buyerName.split(" ")[0]},

Thanks for asking about ${petName}. Attached is everything we have on them — health record, price with nothing hidden, how reserving works, what we guarantee, and an honest list of what a ${breed} actually needs from you.

Nothing in that pack asks you for money. The next step, whenever you are ready, is a twenty-minute video call where you meet ${petName} live and ask us anything.

One thing worth reading twice: ${paymentSafetyText()}

${[KENNEL.name, ...contactLines(), licenceLine()].filter(Boolean).join("\n")}`;
}

function buyerHtml(petName: string, breed: string, buyerName: string) {
  return `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;color:#11110F;line-height:1.6">
  <p>Hi ${escapeHtml(buyerName.split(" ")[0])},</p>
  <p>Thanks for asking about <strong>${escapeHtml(petName)}</strong>. Attached is everything we have on them — health record, price with nothing hidden, how reserving works, what we guarantee, and an honest list of what a ${escapeHtml(breed)} actually needs from you.</p>
  <p>Nothing in that pack asks you for money. The next step, whenever you are ready, is a twenty-minute video call where you meet ${escapeHtml(petName)} live and ask us anything.</p>
  <div style="background:#11110F;color:#FAF7F2;padding:18px 20px;border-radius:14px;font-size:14px">
    <strong style="color:#F2A78F;letter-spacing:.08em;font-size:11px">HOW WE TAKE PAYMENT</strong><br/>
    ${escapeHtml(paymentSafetyText())}
  </div>
  <p style="color:#5C5A53;font-size:13px;margin-top:24px">
    ${[KENNEL.name, ...contactLines(), licenceLine()].filter(Boolean).map((l) => escapeHtml(l!)).join("<br/>")}
  </p>
</div>`;
}

function kennelText(
  petName: string,
  breed: string,
  v: ReturnType<typeof puppyPackSchema.parse>,
) {
  return [
    `New enquiry: ${petName} (${breed})`,
    ``,
    `Name:            ${v.fullName}`,
    `Email:           ${v.email}`,
    `Phone:           ${v.phone}`,
    `Address:         ${addressLines(v).join(", ")}`,
    `Contact by:      ${contactMethodLabel(v.preferredContact)}`,
    `Delivery:        ${deliveryLabel(v.deliveryMethod)}`,
    `Pays by:         ${paymentMethodLabel(v.paymentMethod)}`,
    `Plan:            ${v.paymentPlan === "FULL" ? "Pay in full" : `${DEPOSIT_PERCENT}% down payment`}`,
    `18 or older:     ${v.isAdult ? "yes" : "no"}`,
    `Home:            ${homeTypeLabel(v.homeType)}`,
    `Hours alone:     ${v.hoursAlone}`,
    `Other pets:      ${v.hasOtherPets ? v.otherPetsDetail || "yes" : "none"}`,
    `Children:        ${v.hasChildren ? v.childrenAges || "yes" : "none"}`,
    `Had breed before: ${v.ownedBreedBefore ? "yes" : "no"}`,
    `Timeline:        ${timelineLabel(v.timeline)}`,
    ``,
    `Message:`,
    v.message || "(none)",
  ].join("\n");
}

function kennelHtml(
  petName: string,
  breed: string,
  priceCents: number,
  v: ReturnType<typeof puppyPackSchema.parse>,
) {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#5C5A53;font-size:13px;white-space:nowrap">${label}</td><td style="padding:6px 0;font-weight:600;font-size:13px">${escapeHtml(value)}</td></tr>`;

  // Hours alone is the number that decides most declines, so flag it here.
  const concern =
    v.hoursAlone > 8
      ? `<p style="background:#F2A78F;padding:12px 16px;border-radius:10px;font-size:13px"><strong>Flag:</strong> ${v.hoursAlone} hours alone per day.</p>`
      : "";

  return `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:600px;color:#11110F">
  <h2 style="margin:0 0 4px">${escapeHtml(petName)} · ${escapeHtml(breed)} · ${formatCurrency(priceCents)}</h2>
  <p style="color:#5C5A53;margin:0 0 16px">New enquiry from ${escapeHtml(v.fullName)}</p>
  ${concern}
  <table style="border-collapse:collapse">
    ${row("Email", v.email)}
    ${row("Phone", v.phone)}
    ${row("Address", addressLines(v).join(", "))}
    ${row("Contact by", contactMethodLabel(v.preferredContact))}
    ${row("Delivery", deliveryLabel(v.deliveryMethod))}
    ${row("Pays by", paymentMethodLabel(v.paymentMethod))}
    ${row(
      "Plan",
      v.paymentPlan === "FULL"
        ? `Pay in full: ${formatCurrency(priceCents)}`
        : `${DEPOSIT_PERCENT}% down: ${formatCurrency(depositFor(priceCents))}, then ${formatCurrency(priceCents - depositFor(priceCents))} at handover`,
    )}
    ${row("18 or older", v.isAdult ? "yes" : "no")}
    ${row("Home", homeTypeLabel(v.homeType))}
    ${row("Hours alone", String(v.hoursAlone))}
    ${row("Other pets", v.hasOtherPets ? v.otherPetsDetail || "yes" : "none")}
    ${row("Children", v.hasChildren ? v.childrenAges || "yes" : "none")}
    ${row("Had breed before", v.ownedBreedBefore ? "yes" : "no")}
    ${row("Timeline", timelineLabel(v.timeline))}
  </table>
  ${v.message ? `<p style="margin-top:16px;padding:14px 16px;background:#F2EBE0;border-radius:10px;font-size:14px">${escapeHtml(v.message)}</p>` : ""}
</div>`;
}

function addressLines(v: {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
}) {
  return [v.addressLine1, v.addressLine2, `${v.city}, ${v.state} ${v.postalCode}`].filter(
    (l): l is string => Boolean(l),
  );
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
