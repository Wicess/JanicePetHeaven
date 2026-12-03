import { KENNEL, contactLines, licenceLine, publicPhone } from "@/lib/kennel";
import { paymentSafetyText } from "@/lib/payment-safety";
import {
  escapeHtml,
  paymentWarningHtml,
  renderEmail,
} from "@/lib/email-layout";
import type { ApplicationValues } from "@/lib/application-schema";

/**
 * The two emails an adoption enquiry produces.
 *
 * Each returns `{ html, text }` rather than sending, so the copy can be
 * rendered and eyeballed without a mail provider — and so the action decides
 * the subject and recipients in one place.
 *
 * Every message is sent as both parts. A text/plain alternative is not
 * decoration: some corporate gateways strip HTML outright, Apple Watch shows
 * only the plain part, and a missing one measurably raises spam scores.
 */

const site = KENNEL.siteUrl.replace(/\/$/, "");

export function applicantEmail(opts: {
  firstName: string;
  petName: string;
  petSlug: string;
}): { html: string; text: string } {
  const { firstName, petName, petSlug } = opts;
  const petUrl = `${site}/adopt/${petSlug}`;

  const html = renderEmail({
    preheader: `Your pack for ${petName} — the questionnaire, health record and full pricing.`,
    heading: `Thanks, ${escapeHtml(firstName)} — we have your details.`,
    bodyHtml: `
      <p style="margin:0 0 16px">
        You asked about <strong style="color:#11110F">${escapeHtml(petName)}</strong>,
        and a real person here is putting the pack together now. It lands in this
        inbox within 24 hours.
      </p>

      <p style="margin:0 0 10px"><strong style="color:#11110F">What is in it</strong></p>
      <ul style="margin:0 0 18px;padding-left:20px">
        <li style="margin-bottom:6px">The adoption questionnaire — fill it in and send it back</li>
        <li style="margin-bottom:6px">${escapeHtml(petName)}'s full health record and both parents' testing</li>
        <li style="margin-bottom:6px">The complete price, with nothing added later</li>
        <li>How reserving works, and what we guarantee</li>
      </ul>

      <p style="margin:0 0 16px">
        Nothing in the pack asks you for money. Take as long as you need over it —
        ${escapeHtml(petName)} is not held or promised to anyone while you read.
      </p>

      <p style="margin:0">
        ${publicPhone()
          ? `If anything is urgent, call us on <a href="tel:${escapeHtml(publicPhone()!.replace(/[^\d+]/g, ""))}" style="color:#C4674B">${escapeHtml(publicPhone()!)}</a>.`
          : `If anything is urgent, just reply to this email.`}
      </p>

      ${paymentWarningHtml()}
    `,
    button: { label: `See ${petName} again`, href: petUrl },
  });

  const text = [
    `Thanks, ${firstName} — we have your details.`,
    ``,
    `You asked about ${petName}, and a real person here is putting the pack`,
    `together now. It lands in this inbox within 24 hours.`,
    ``,
    `WHAT IS IN IT`,
    `  - The adoption questionnaire — fill it in and send it back`,
    `  - ${petName}'s full health record and both parents' testing`,
    `  - The complete price, with nothing added later`,
    `  - How reserving works, and what we guarantee`,
    ``,
    `Nothing in the pack asks you for money. Take as long as you need over it —`,
    `${petName} is not held or promised to anyone while you read.`,
    ``,
    `See ${petName} again: ${petUrl}`,
    `Anything urgent: ${publicPhone() ?? "reply to this email"}`,
    ``,
    `HOW WE TAKE PAYMENT`,
    paymentSafetyText(),
    ``,
    KENNEL.name,
    ...contactLines(),
    ...(licenceLine() ? [licenceLine()!] : []),
  ].join("\n");

  return { html, text };
}

export function kennelNotificationEmail(opts: {
  pet: string;
  petSlug: string;
  values: ApplicationValues;
}): { html: string; text: string } {
  const { pet, petSlug, values } = opts;
  const v = values;

  const address = [
    v.addressLine1,
    v.addressLine2 || null,
    `${v.city}, ${v.state.toUpperCase()} ${v.postalCode}`,
  ]
    .filter(Boolean)
    .join("\n");

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:7px 16px 7px 0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5C5A53;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>
      <td style="padding:7px 0;font-size:15px;color:#11110F">${value}</td>
    </tr>`;

  const html = renderEmail({
    preheader: `${v.fullName} · ${v.email} · ${v.phone}`,
    heading: `New enquiry — ${escapeHtml(pet)}`,
    bodyHtml: `
      <p style="margin:0 0 18px">Send the pack, then call within 24 hours.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
        ${row("Name", escapeHtml(v.fullName))}
        ${row("Email", `<a href="mailto:${escapeHtml(v.email)}" style="color:#C4674B">${escapeHtml(v.email)}</a>`)}
        ${row("Phone", `<a href="tel:${escapeHtml(v.phone.replace(/[^\d+]/g, ""))}" style="color:#C4674B">${escapeHtml(v.phone)}</a>`)}
        ${row("Address", escapeHtml(address).replace(/\n/g, "<br>"))}
        ${row("Puppy", `<a href="${site}/adopt/${escapeHtml(petSlug)}" style="color:#C4674B">${escapeHtml(pet)}</a>`)}
      </table>
    `,
  });

  const text = [
    `New enquiry — ${pet}`,
    `Send the pack, then call within 24 hours.`,
    ``,
    `Name:    ${v.fullName}`,
    `Email:   ${v.email}`,
    `Phone:   ${v.phone}`,
    `Address: ${address.replace(/\n/g, "\n         ")}`,
    `Puppy:   ${pet} — ${site}/adopt/${petSlug}`,
  ].join("\n");

  return { html, text };
}
