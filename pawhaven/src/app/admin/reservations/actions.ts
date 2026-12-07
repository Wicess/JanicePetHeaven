"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { revalidateSiteUrls } from "@/lib/revalidate-site-urls";
import { z } from "zod";
import type { Prisma, ReservationState } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { sendEmail } from "@/lib/email";
import { KENNEL, publicPhone } from "@/lib/kennel";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { formatCurrency } from "@/lib/utils";
import {
  buildInstructions,
  canTransition,
  DEPOSIT_RAILS,
  refundDeadlineFrom,
  reservationMoney,
  RESERVATION_STATE_LABEL,
} from "@/lib/reservations";
import { reservationInvoice } from "@/lib/invoice/build";
import { postInvoiceToThread } from "@/lib/invoice/deliver";
import { invoicePhoto } from "@/lib/invoice/render";

export type ReservationActionResult =
  | { ok: true; state: ReservationState; message: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

const postDetails = z.object({
  action: z.literal("post-details"),
  reservationId: z.string().min(1),
  rail: z.enum(["BANK_TRANSFER", "ZELLE", "CHECK", "CASH_ON_COLLECTION"]),
  // The single value the operator types. Everything else is derived.
  destination: z.string().trim().min(3, "Enter where the deposit should go"),
  accountName: z.string().trim().optional(),
});

const markDepositPaid = z.object({
  action: z.literal("mark-deposit-paid"),
  reservationId: z.string().min(1),
  paymentReference: z.string().trim().optional(),
});

const reject = z.object({
  action: z.literal("reject"),
  reservationId: z.string().min(1),
  reason: z.string().trim().min(3, "Tell the buyer what to fix"),
});

const markBalancePaid = z.object({
  action: z.literal("mark-balance-paid"),
  reservationId: z.string().min(1),
});

const close = z.object({
  action: z.enum(["cancel", "refund"]),
  reservationId: z.string().min(1),
  reason: z.string().trim().optional(),
});

const schema = z.discriminatedUnion("action", [
  postDetails,
  markDepositPaid,
  reject,
  markBalancePaid,
  close,
]);

export type ReservationActionInput = z.infer<typeof schema>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (!out[path]) out[path] = issue.message;
  }
  return out;
}

/**
 * Neon sleeps. A cold start surfaces as a connect error mid-write, and "HTTP
 * 500" tells an operator nothing they can act on — so translate it into the
 * one instruction that actually resolves it.
 */
function translateDbError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/timeout|ECONNRESET|terminating connection|Closed|fetch failed/i.test(message)) {
    return "The database was waking up and the change did not save. Please click again.";
  }
  if (/Unique constraint/i.test(message)) {
    return "That reference is already in use. Reload the page and try again.";
  }
  return "Something went wrong saving that. Nothing was changed — please try again.";
}

function revalidate(reservationId: string, petSlug: string | null) {
  revalidatePath("/admin/reservations");
  revalidatePath(`/admin/reservations/${reservationId}`);
  revalidatePath("/admin");
  revalidatePath("/adopt");
  if (petSlug) revalidatePath(`/adopt/${petSlug}`);
  revalidateSiteUrls();
}

async function audit(
  actorId: string,
  action: string,
  reservationId: string,
  metadata: Prisma.InputJsonValue,
) {
  await db.auditLog
    .create({
      data: {
        actorId,
        action,
        entity: "Reservation",
        entityId: reservationId,
        metadata,
      },
    })
    .catch((err) => console.error("[reservations] audit write failed", err));
}

// ---------------------------------------------------------------------------
// The action
// ---------------------------------------------------------------------------

export async function reservationAction(
  input: ReservationActionInput,
): Promise<ReservationActionResult> {
  // Guard first, always — before validation, before any read.
  const admin = await requireAdmin();
  await refreshKennelSettings();

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }
  const data = parsed.data;

  const reservation = await db.reservation.findUnique({
    where: { id: data.reservationId },
    include: { pet: { select: { id: true, name: true, slug: true } } },
  });
  if (!reservation) {
    return { ok: false, error: "That reservation no longer exists." };
  }

  const money = reservationMoney({
    puppyPriceCents: reservation.puppyPriceCents,
    depositCents: reservation.depositCents,
    deliveryCents: reservation.deliveryCents,
    paymentPlan: reservation.paymentPlan,
  });

  try {
    switch (data.action) {
      // ---------------------------------------------------------------
      case "post-details": {
        // Re-sending is legitimate — the operator may correct a typo or the
        // buyer may lose the email — so DETAILS_SENT is allowed as a source.
        const legal: ReservationState[] = [
          "AWAITING_DETAILS",
          "DETAILS_SENT",
          "REJECTED",
        ];
        if (!legal.includes(reservation.state)) {
          return {
            ok: false,
            error: `Payment details cannot be sent while this reservation is "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        const railConfig = DEPOSIT_RAILS[data.rail];
        const accountName = data.accountName?.trim() || railConfig.accountName;
        const instructions = buildInstructions({
          rail: data.rail,
          destination: data.destination,
          accountName,
          reference: reservation.reference,
          puppyName: reservation.pet.name,
          money,
        });

        await db.reservation.update({
          where: { id: reservation.id },
          data: {
            state: "DETAILS_SENT",
            rail: data.rail,
            accountName,
            destination: data.destination,
            instructions,
            detailsSentAt: new Date(),
            // Clearing the rejection keeps a re-send from showing the buyer a
            // stale "we rejected your proof" banner alongside fresh details.
            rejectedAt: null,
            rejectionReason: null,
          },
        });

        await audit(admin.id, "reservation.details_sent", reservation.id, {
          rail: data.rail,
          reference: reservation.reference,
        });

        // Email failure must not fail the request — the state change already
        // succeeded and the operator can resend from the panel.
        const emailed = await sendDetailsEmail({
          to: reservation.buyerEmail,
          buyerName: reservation.buyerName,
          puppyName: reservation.pet.name,
          reference: reservation.reference,
          railLabel: railConfig.label,
          accountName,
          destination: data.destination,
          instructions,
          money,
        }).catch((err) => {
          console.error("[reservations] details email threw", err);
          return { sent: false as const };
        });

        // The same details as an invoice image in the buyer's own chat —
        // the thread they used when they asked for this puppy.
        const chatThreadId = reservation.enquiryId
          ? (
              await db.puppyEnquiry.findUnique({
                where: { id: reservation.enquiryId },
                select: { chatThreadId: true },
              })
            )?.chatThreadId ?? null
          : null;
        if (chatThreadId) {
          const rail = data.rail;
          const destination = data.destination;
          after(() =>
            sendReservationInvoice({
              threadId: chatThreadId,
              reservationId: reservation.id,
              petId: reservation.pet.id,
              reference: reservation.reference,
              buyer: {
                name: reservation.buyerName,
                email: reservation.buyerEmail,
                phone: reservation.buyerPhone,
              },
              money,
              rail,
              accountName,
              destination,
              instructions,
            }),
          );
        }

        revalidate(reservation.id, reservation.pet.slug);
        const chatNote = chatThreadId
          ? " The invoice is being posted in their chat."
          : " They have no linked chat, so no invoice image was posted.";
        return {
          ok: true,
          state: "DETAILS_SENT",
          message:
            (emailed.sent
              ? `Payment details emailed to ${reservation.buyerEmail}.`
              : `Details saved, but the email did not send. Copy the instructions to the buyer by hand.`) + chatNote,
        };
      }

      // ---------------------------------------------------------------
      case "mark-deposit-paid": {
        // Confirming money is ADMIN-only. STAFF can run the rest of the
        // pipeline but cannot declare that funds landed.
        if (!can(admin.role, "settlement:confirm")) {
          return {
            ok: false,
            error:
              "Only an admin can confirm a deposit. Ask an admin to check the bank and confirm.",
          };
        }
        if (!canTransition(reservation.state, "DEPOSIT_PAID")) {
          return {
            ok: false,
            error:
              reservation.state === "DEPOSIT_PAID"
                ? "This deposit is already confirmed."
                : `A deposit cannot be confirmed from "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        const paidAt = new Date();
        const refundDeadlineAt = refundDeadlineFrom(paidAt);

        // Settlement state, the money record, and the puppy's own lifecycle
        // move together or not at all — a confirmed deposit with a puppy still
        // showing AVAILABLE is how two families get sold the same dog.
        // Interactive transaction: the "is anyone else holding this puppy?"
        // check and the writes must see the same data, and the reservation
        // write is conditional on its state so a double-click (or two admins)
        // cannot confirm twice.
        const conflict = await db.$transaction(async (tx) => {
          const holder = await tx.reservation.findFirst({
            where: {
              petId: reservation.pet.id,
              id: { not: reservation.id },
              state: { in: ["DEPOSIT_PAID", "BALANCE_PAID"] },
            },
            select: { reference: true },
          });
          if (holder) return `${reservation.pet.name} is already held by reservation ${holder.reference}. Cancel or refund that one first.`;

          const pet = await tx.pet.findUnique({
            where: { id: reservation.pet.id },
            select: { status: true },
          });
          if (pet?.status === "ADOPTED") return `${reservation.pet.name} is already marked as gone home.`;

          const moved = await tx.reservation.updateMany({
            where: { id: reservation.id, state: reservation.state },
            data: {
              state: "DEPOSIT_PAID",
              depositPaidAt: paidAt,
              refundDeadlineAt,
              confirmedById: admin.id,
              paymentReference:
                data.paymentReference?.trim() || reservation.paymentReference,
              proofSubmittedAt: reservation.proofSubmittedAt ?? paidAt,
            },
          });
          if (moved.count === 0) return "This reservation changed while you were looking at it. Refresh and try again.";

          await tx.pet.update({
            where: { id: reservation.pet.id },
            data: { status: "PENDING", holdUntil: refundDeadlineAt },
          });
          return null;
        });
        if (conflict) return { ok: false, error: conflict };

        await sendBuyerUpdate({
          to: reservation.buyerEmail,
          subject: `Deposit received — ${reservation.pet.name} is yours · ${reservation.reference}`,
          buyerName: reservation.buyerName,
          paragraphs: [
            `We have received your ${formatCurrency(reservation.depositCents)} deposit for ${reservation.pet.name} (reference ${reservation.reference}). ${reservation.pet.name} is now reserved for you and off the available list.`,
            `Your deposit is refundable in full until ${refundDeadlineAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.`,
            `The balance of ${formatCurrency(money.balanceCents)} is due at handover. We will be in touch to arrange the date and how ${reservation.pet.name} gets to you.`,
          ],
        });

        await audit(admin.id, "reservation.deposit_confirmed", reservation.id, {
          depositCents: reservation.depositCents,
          petId: reservation.pet.id,
          reference: reservation.reference,
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "DEPOSIT_PAID",
          message: `Deposit confirmed. ${reservation.pet.name} is on hold and the refund window closes ${refundDeadlineAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`,
        };
      }

      // ---------------------------------------------------------------
      case "reject": {
        if (!canTransition(reservation.state, "REJECTED")) {
          return {
            ok: false,
            error: `Nothing to reject while this reservation is "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        // Prior details are preserved deliberately: the buyer re-submits
        // against the same instructions, so wiping them would force the
        // operator to re-type a destination they already got right.
        await db.reservation.update({
          where: { id: reservation.id },
          data: {
            state: "REJECTED",
            rejectedAt: new Date(),
            rejectionReason: data.reason,
          },
        });

        await audit(admin.id, "reservation.proof_rejected", reservation.id, {
          reason: data.reason,
        });

        await sendRejectionEmail({
          to: reservation.buyerEmail,
          buyerName: reservation.buyerName,
          puppyName: reservation.pet.name,
          reference: reservation.reference,
          reason: data.reason,
          instructions: reservation.instructions,
        }).catch((err) =>
          console.error("[reservations] rejection email threw", err),
        );

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "REJECTED",
          message: "Marked as not matching. The buyer can re-submit.",
        };
      }

      // ---------------------------------------------------------------
      case "mark-balance-paid": {
        if (!can(admin.role, "settlement:confirm")) {
          return {
            ok: false,
            error: "Only an admin can confirm the balance.",
          };
        }
        if (!canTransition(reservation.state, "BALANCE_PAID")) {
          return {
            ok: false,
            error: `The balance cannot be confirmed from "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        const balanceMoved = await db.$transaction(async (tx) => {
          const moved = await tx.reservation.updateMany({
            where: { id: reservation.id, state: reservation.state },
            data: { state: "BALANCE_PAID", balancePaidAt: new Date() },
          });
          if (moved.count === 0) return false;
          await tx.pet.update({
            where: { id: reservation.pet.id },
            data: { status: "ADOPTED", holdUntil: null },
          });
          return true;
        });
        if (!balanceMoved) {
          return {
            ok: false,
            error: "This reservation changed while you were looking at it. Refresh and try again.",
          };
        }

        await sendBuyerUpdate({
          to: reservation.buyerEmail,
          subject: `Paid in full — welcome home, ${reservation.pet.name} · ${reservation.reference}`,
          buyerName: reservation.buyerName,
          paragraphs: [
            `We have received the balance for ${reservation.pet.name}. You are paid in full (reference ${reservation.reference}), and your receipt is this email.`,
            `Book a check-up with your own vet within ten days — that starts the 10-day health guarantee. The 2-year genetic guarantee and our lifetime take-back are in your contract.`,
            `Thank you for choosing us. Send us a photo any time; we love seeing them grow up.`,
          ],
        });

        await audit(admin.id, "reservation.balance_confirmed", reservation.id, {
          balanceCents: money.balanceCents,
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "BALANCE_PAID",
          message: `Paid in full. ${reservation.pet.name} is marked as gone home.`,
        };
      }

      // ---------------------------------------------------------------
      case "cancel":
      case "refund": {
        const target: ReservationState =
          data.action === "refund" ? "REFUNDED" : "CANCELLED";

        if (target === "REFUNDED" && !can(admin.role, "settlement:confirm")) {
          return { ok: false, error: "Only an admin can record a refund." };
        }
        if (!canTransition(reservation.state, target)) {
          return {
            ok: false,
            error: `Cannot ${data.action} from "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        // Release the puppy only if THIS reservation was the one holding it.
        // Cancelling a reservation that never got a deposit used to flip the
        // puppy to AVAILABLE unconditionally — relisting a dog that had
        // already been sold to someone else.
        const wasHolding = reservation.state === "DEPOSIT_PAID";
        const released = await db.$transaction(async (tx) => {
          const moved = await tx.reservation.updateMany({
            where: { id: reservation.id, state: reservation.state },
            data: {
              state: target,
              cancelledAt: target === "CANCELLED" ? new Date() : undefined,
              refundedAt: target === "REFUNDED" ? new Date() : undefined,
              notes: data.reason
                ? [reservation.notes, data.reason].filter(Boolean).join("\n\n")
                : reservation.notes,
            },
          });
          if (moved.count === 0) return null;
          if (!wasHolding) return false;
          const pet = await tx.pet.updateMany({
            where: { id: reservation.pet.id, status: "PENDING" },
            data: { status: "AVAILABLE", holdUntil: null },
          });
          return pet.count > 0;
        });
        if (released === null) {
          return {
            ok: false,
            error: "This reservation changed while you were looking at it. Refresh and try again.",
          };
        }

        await sendBuyerUpdate({
          to: reservation.buyerEmail,
          subject:
            target === "REFUNDED"
              ? `Your deposit has been refunded · ${reservation.reference}`
              : `Your reservation has been cancelled · ${reservation.reference}`,
          buyerName: reservation.buyerName,
          paragraphs: [
            target === "REFUNDED"
              ? `We have refunded your ${formatCurrency(reservation.depositCents)} deposit for ${reservation.pet.name} (reference ${reservation.reference}). Depending on your bank it can take a few working days to show.`
              : `Your reservation for ${reservation.pet.name} (reference ${reservation.reference}) has been cancelled.`,
            ...(data.reason ? [data.reason] : []),
            `If this is a surprise or you would like another puppy, reply to this email${publicPhone() ? ` or call ${publicPhone()}` : ""}.`,
          ],
        });

        await audit(admin.id, `reservation.${data.action}`, reservation.id, {
          reason: data.reason ?? null,
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: target,
          message: released
            ? `${RESERVATION_STATE_LABEL[target]}. ${reservation.pet.name} is back on the available list.`
            : `${RESERVATION_STATE_LABEL[target]}. ${reservation.pet.name}'s listing was not changed.`,
        };
      }
    }
  } catch (err) {
    console.error("[reservations] action failed", err);
    return { ok: false, error: translateDbError(err) };
  }
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Short status email to the buyer at each step after the details. */
async function sendBuyerUpdate(input: {
  to: string;
  subject: string;
  buyerName: string;
  paragraphs: string[];
}) {
  const text = [
    `Hello ${input.buyerName},`,
    ``,
    ...input.paragraphs.flatMap((p) => [p, ""]),
    [KENNEL.name, publicPhone()].filter(Boolean).join(" · "),
  ].join("\n");
  const html = `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;color:#11110F;line-height:1.6">
      <p>Hello ${escapeHtml(input.buyerName)},</p>
      ${input.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      <p style="color:#5C5A53;font-size:14px">${escapeHtml([KENNEL.name, publicPhone()].filter(Boolean).join(" · "))}</p>
    </div>`;
  // Never blocks the state change: the money is already recorded.
  await sendEmail({
    to: input.to,
    subject: input.subject,
    html,
    text,
    replyTo: KENNEL.inboxEmail,
  }).catch((err) => console.error("[reservations] buyer email failed", err));
}

async function sendDetailsEmail(input: {
  to: string;
  buyerName: string;
  puppyName: string;
  reference: string;
  railLabel: string;
  accountName: string;
  destination: string;
  instructions: string;
  money: ReturnType<typeof reservationMoney>;
}) {
  const { money } = input;

  // One clearly-labelled line per figure. If delivery is not being taken there
  // is no line for it, rather than a $0 row that invites a question.
  const lines = [
    ["Puppy", formatCurrency(money.puppyPriceCents)],
    ...(money.deliveryCents > 0
      ? [["Ground delivery", formatCurrency(money.deliveryCents)] as const]
      : []),
    ["Total", formatCurrency(money.totalCents)],
    ["Deposit due now", formatCurrency(money.depositCents)],
    ["Balance at collection", formatCurrency(money.balanceCents)],
  ];

  const text = [
    `Hello ${input.buyerName},`,
    ``,
    `Here is how to place your deposit on ${input.puppyName}.`,
    ``,
    `Your reference: ${input.reference}`,
    `Method: ${input.railLabel}`,
    `Account name: ${input.accountName}`,
    `Send to: ${input.destination}`,
    ``,
    ...lines.map(([k, v]) => `${k}: ${v}`),
    ``,
    input.instructions,
    ``,
    `Questions: reply to this email${publicPhone() ? ` or call ${publicPhone()}` : ""}.`,
    `${KENNEL.legalName}`,
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;color:#11110F">
      <p>Hello ${escapeHtml(input.buyerName)},</p>
      <p>Here is how to place your deposit on <strong>${escapeHtml(input.puppyName)}</strong>.</p>
      <table style="border-collapse:collapse;margin:20px 0;width:100%">
        <tr><td style="padding:6px 0;color:#5C5A53">Your reference</td><td style="padding:6px 0;text-align:right"><strong>${escapeHtml(input.reference)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#5C5A53">Method</td><td style="padding:6px 0;text-align:right">${escapeHtml(input.railLabel)}</td></tr>
        <tr><td style="padding:6px 0;color:#5C5A53">Account name</td><td style="padding:6px 0;text-align:right">${escapeHtml(input.accountName)}</td></tr>
        <tr><td style="padding:6px 0;color:#5C5A53">Send to</td><td style="padding:6px 0;text-align:right"><strong>${escapeHtml(input.destination)}</strong></td></tr>
      </table>
      <table style="border-collapse:collapse;margin:20px 0;width:100%;border-top:1px solid #E8DCC9">
        ${lines
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 0;color:#5C5A53">${escapeHtml(String(k))}</td><td style="padding:6px 0;text-align:right">${escapeHtml(String(v))}</td></tr>`,
          )
          .join("")}
      </table>
      <ol style="line-height:1.7;padding-left:18px">
        ${input.instructions
          .split("\n")
          .map((l) => l.replace(/^\d+\.\s*/, ""))
          .filter(Boolean)
          .map((l) => `<li>${escapeHtml(l)}</li>`)
          .join("")}
      </ol>
      <p style="color:#5C5A53;font-size:14px">Questions: reply to this email${publicPhone() ? ` or call ${escapeHtml(publicPhone()!)}` : ""}.</p>
      <p style="color:#5C5A53;font-size:14px">${escapeHtml(KENNEL.legalName)}</p>
    </div>
  `;

  return sendEmail({
    to: input.to,
    subject: `Deposit details for ${input.puppyName} · ${input.reference}`,
    html,
    text,
    replyTo: KENNEL.inboxEmail,
  });
}

async function sendRejectionEmail(input: {
  to: string;
  buyerName: string;
  puppyName: string;
  reference: string;
  reason: string;
  instructions: string | null;
}) {
  const text = [
    `Hello ${input.buyerName},`,
    ``,
    `We could not match a payment for ${input.puppyName} (${input.reference}) yet.`,
    ``,
    input.reason,
    ``,
    input.instructions
      ? `The original instructions are unchanged:\n\n${input.instructions}`
      : "",
    ``,
    `Reply to this email with the transfer reference and we will look again.`,
    `${KENNEL.legalName}`,
  ]
    .filter(Boolean)
    .join("\n");

  return sendEmail({
    to: input.to,
    subject: `We could not match your payment · ${input.reference}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#11110F">
      <p>Hello ${escapeHtml(input.buyerName)},</p>
      <p>We could not match a payment for <strong>${escapeHtml(input.puppyName)}</strong> (${escapeHtml(input.reference)}) yet.</p>
      <p>${escapeHtml(input.reason)}</p>
      ${input.instructions ? `<p style="color:#5C5A53;font-size:14px">The original instructions are unchanged.</p><pre style="white-space:pre-wrap;font-family:inherit;background:#FAF7F2;padding:14px;border-radius:12px">${escapeHtml(input.instructions)}</pre>` : ""}
      <p>Reply to this email with the transfer reference and we will look again.</p>
      <p style="color:#5C5A53;font-size:14px">${escapeHtml(KENNEL.legalName)}</p>
    </div>`,
    text,
    replyTo: KENNEL.inboxEmail,
  });
}

/** Render the reservation invoice and post it into the buyer's chat. */
async function sendReservationInvoice(input: {
  threadId: string;
  reservationId: string;
  petId: string;
  reference: string;
  buyer: { name: string; email: string; phone: string | null };
  money: ReturnType<typeof reservationMoney>;
  rail: Parameters<typeof buildInstructions>[0]["rail"];
  accountName: string;
  destination: string;
  instructions: string;
}) {
  const pet = await db.pet.findUnique({
    where: { id: input.petId },
    select: {
      name: true,
      breedPrimary: true,
      sex: true,
      color: true,
      ageMonths: true,
      microchipId: true,
      media: {
        where: { type: "PHOTO" },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        take: 1,
        select: { url: true },
      },
    },
  });
  if (!pet) return;
  const cash = input.rail === "CASH_ON_COLLECTION";
  await postInvoiceToThread({
    threadId: input.threadId,
    fileName: `invoice-${input.reference}.png`,
    adminPath: `/admin/reservations/${input.reservationId}`,
    message: cash
      ? `Here is your invoice for ${pet.name}. Please quote ${input.reference} when you arrive to collect.`
      : `Here is your invoice for ${pet.name}, with the deposit details. Please use ${input.reference} as the payment reference, and tell us here once it is sent.`,
    data: reservationInvoice({
      reference: input.reference,
      sentAt: new Date(),
      pet,
      photo: await invoicePhoto(pet.media[0]?.url),
      buyer: input.buyer,
      money: input.money,
      rail: input.rail,
      accountName: input.accountName,
      destination: input.destination,
      steps: input.instructions
        .split("\n")
        .map((l) => l.replace(/^\d+\.\s*/, "").trim())
        .filter(Boolean),
    }),
  });
}
