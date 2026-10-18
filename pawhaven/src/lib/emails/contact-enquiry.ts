import { KENNEL } from "@/lib/kennel";
import { escapeHtml, renderEmail } from "@/lib/email-layout";

/**
 * The two emails a /contact submission produces.
 *
 * Same shape as the adoption enquiry pair: each returns `{ html, text }`
 * rather than sending, so the copy can be rendered and eyeballed without a
 * mail provider, and the action decides subjects and recipients in one place.
 *
 * Both parts are always produced. A text/plain alternative is not decoration:
 * some corporate gateways strip HTML outright, Apple Watch shows only the
 * plain part, and a missing one measurably raises spam scores.
 *
 * Every value here is typed by a stranger into a public form, so it is escaped
 * on the way into the HTML — including the free-text message body, which is
 * the one field long enough to hide markup in.
 */

const site = KENNEL.siteUrl.replace(/\/$/, "");

/** The window promised on /contact. Kept in one place so the two disagree. */
const REPLY_WINDOW = "two business days";

export interface ContactEnquiry {
  name: string;
  email: string;
  /** Optional on the form — omitted from the email rather than shown blank. */
  phone?: string | null;
  subject?: string | null;
  body: string;
}

/**
 * Untrusted multi-line input to HTML: escape first, then restore the author's
 * line breaks. Doing it in this order means a message containing "<br>" is
 * shown as typed instead of becoming markup.
 */
function multilineHtml(value: string) {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");
}

function telHref(value: string) {
  return value.replace(/[^\d+]/g, "");
}

/**
 * Our copy. `replyTo` is set to the sender by the action, so hitting reply in
 * the shared inbox answers the person rather than the kennel address.
 */
export function contactNotificationEmail(enquiry: ContactEnquiry): {
  html: string;
  text: string;
} {
  const { name, email, phone, subject, body } = enquiry;
  const topic = subject?.trim() || "";

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:7px 16px 7px 0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5C5A53;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>
      <td style="padding:7px 0;font-size:15px;color:#11110F">${value}</td>
    </tr>`;

  const html = renderEmail({
    preheader: [name, email, topic].filter(Boolean).join(" · "),
    heading: topic
      ? `Contact form — ${escapeHtml(topic)}`
      : "New message from the contact form",
    bodyHtml: `
      <p style="margin:0 0 18px">Reply within ${escapeHtml(REPLY_WINDOW)} — the page promises it.</p>

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
        ${row("Name", escapeHtml(name))}
        ${row("Email", `<a href="mailto:${escapeHtml(email)}" style="color:#C4674B">${escapeHtml(email)}</a>`)}
        ${
          phone
            ? row(
                "Phone",
                `<a href="tel:${escapeHtml(telHref(phone))}" style="color:#C4674B">${escapeHtml(phone)}</a>`,
              )
            : ""
        }
        ${topic ? row("Subject", escapeHtml(topic)) : ""}
      </table>

      <p style="margin:22px 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5C5A53">Message</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
        <tr>
          <td style="background:#F2EBE0;border-radius:14px;padding:16px 18px;font-size:15px;line-height:1.65;color:#11110F">
            ${multilineHtml(body)}
          </td>
        </tr>
      </table>
    `,
  });

  const text = [
    topic ? `Contact form — ${topic}` : `New message from the contact form`,
    `Reply within ${REPLY_WINDOW} — the page promises it.`,
    ``,
    `Name:    ${name}`,
    `Email:   ${email}`,
    ...(phone ? [`Phone:   ${phone}`] : []),
    ...(topic ? [`Subject: ${topic}`] : []),
    ``,
    `MESSAGE`,
    body,
  ].join("\n");

  return { html, text };
}

/**
 * Their copy — proof the form worked, and a number to call if it is urgent.
 * The message is quoted back so a bounced or misfiled reply still leaves the
 * sender holding what they wrote.
 */
export function contactAcknowledgementEmail(enquiry: ContactEnquiry): {
  html: string;
  text: string;
} {
  const { name, subject, body } = enquiry;
  const firstName = name.trim().split(/\s+/)[0] || name;
  const topic = subject?.trim() || "";

  const html = renderEmail({
    preheader: `We have your message — a real person replies within ${REPLY_WINDOW}.`,
    heading: `Thanks, ${escapeHtml(firstName)} — your message is with us.`,
    bodyHtml: `
      <p style="margin:0 0 16px">
        A real person reads every message that comes through
        ${escapeHtml(KENNEL.domain)}, and one of us will write back within
        <strong style="color:#11110F">${escapeHtml(REPLY_WINDOW)}</strong>.
        This is the only automatic email you will get from us about it.
      </p>

      ${topic ? `<p style="margin:0 0 10px"><strong style="color:#11110F">Subject:</strong> ${escapeHtml(topic)}</p>` : ""}

      <p style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5C5A53">What you sent us</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 18px">
        <tr>
          <td style="background:#F2EBE0;border-radius:14px;padding:16px 18px;font-size:15px;line-height:1.65;color:#3A3833">
            ${multilineHtml(body)}
          </td>
        </tr>
      </table>

      <p style="margin:0">
        If it cannot wait, call us on
        <a href="tel:${escapeHtml(telHref(KENNEL.phone))}" style="color:#C4674B">${escapeHtml(KENNEL.phone)}</a>
        — Mon–Fri 10am–6pm, Sat 10am–4pm.
      </p>
    `,
    button: { label: "Back to the site", href: site },
  });

  const text = [
    `Thanks, ${firstName} — your message is with us.`,
    ``,
    `A real person reads every message that comes through ${KENNEL.domain}, and`,
    `one of us will write back within ${REPLY_WINDOW}. This is the only`,
    `automatic email you will get from us about it.`,
    ``,
    ...(topic ? [`Subject: ${topic}`, ``] : []),
    `WHAT YOU SENT US`,
    body,
    ``,
    `If it cannot wait, call us on ${KENNEL.phone} — Mon–Fri 10am–6pm,`,
    `Sat 10am–4pm.`,
    ``,
    `${site}`,
    ``,
    `${KENNEL.name} · ${KENNEL.phone}`,
    `${KENNEL.address}`,
    `USDA ${KENNEL.usdaLicence} · ${KENNEL.statePermit}`,
  ].join("\n");

  return { html, text };
}
