import { KENNEL, contactLines, licenceLine } from "@/lib/kennel";
import { paymentSafetyText } from "@/lib/payment-safety";

/**
 * The shared shell every transactional email is rendered into.
 *
 * Email is not the web. Three constraints shape everything below:
 *
 *  - Outlook renders through Word, which ignores flexbox, grid and most of
 *    `div` layout. Tables with explicit widths are the only reliable box.
 *  - `<style>` blocks are stripped by Gmail's clipped view and by several
 *    mobile clients, so every rule is inlined on the element it applies to.
 *  - Remote images are blocked by default in Outlook and Apple Mail. The logo
 *    therefore carries real alt text, and no information exists only inside an
 *    image — an email with every image suppressed still reads completely.
 *
 * The palette is the site's: ink #11110F, cream #FAF7F2, terracotta #C4674B.
 */


const INK = "#11110F";
const INK_SOFT = "#3A3833";
const MUTED = "#5C5A53";
const CREAM = "#FAF7F2";
const CREAM_DEEP = "#F2EBE0";
const TERRACOTTA = "#C4674B";

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface EmailButton {
  label: string;
  href: string;
}

/**
 * `heading` and `bodyHtml` are trusted HTML — callers escape the values they
 * interpolate. Escaping again here would double-encode them (`&amp;lt;`).
 *
 * @param preheader The grey line the inbox shows beside the subject. Left out,
 *   clients scrape the first body text — usually "View in browser" or the
 *   opening of the greeting, neither of which sells the open.
 */
export function renderEmail(opts: {
  preheader: string;
  heading: string;
  bodyHtml: string;
  button?: EmailButton;
}): string {
  const { preheader, heading, bodyHtml, button } = opts;

  const buttonHtml = button
    ? `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px">
        <tr>
          <td align="center" bgcolor="${INK}" style="border-radius:999px">
            <a href="${escapeHtml(button.href)}"
               style="display:inline-block;padding:14px 30px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;color:${CREAM};text-decoration:none;border-radius:999px">
              ${escapeHtml(button.label)}
            </a>
          </td>
        </tr>
      </table>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${heading}</title>
</head>
<body style="margin:0;padding:0;background:${CREAM_DEEP};-webkit-font-smoothing:antialiased">

<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;height:0;width:0">
  ${escapeHtml(preheader)}
</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${CREAM_DEEP}">
  <tr>
    <td align="center" style="padding:32px 16px">

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px">

        <tr>
          <td align="center" style="padding:8px 0 24px">
            <!-- The logo lockup (puppy + script wordmark). Clients that block
                 remote images show the alt text, styled as the wordmark, so the
                 header still reads "Janice Pet Heaven". -->
            <img src="${escapeHtml(KENNEL.siteUrl)}/brand/janicepetheaven-email-logo.png"
                 width="270" height="100" alt="${escapeHtml(KENNEL.name)}"
                 style="display:block;margin:0 auto;width:270px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-style:italic;color:#1F6A78">
          </td>
        </tr>

        <tr>
          <td style="background:${CREAM};border-radius:20px;padding:40px 36px">

            <h1 style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.15;font-weight:400;color:${INK};letter-spacing:-0.01em">
              ${heading}
            </h1>

            <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.65;color:${INK_SOFT}">
              ${bodyHtml}
            </div>

            ${buttonHtml}
          </td>
        </tr>

        <tr>
          <td style="padding:28px 36px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:1.7;color:${MUTED}">
            <strong style="color:${INK_SOFT}">${escapeHtml(KENNEL.name)}</strong>${contactLines().map((l) => `<br>${escapeHtml(l)}`).join("")}
            ${licenceLine() ? `<br><span style="color:${TERRACOTTA}">${escapeHtml(licenceLine()!)}</span>` : ""}
            <p style="margin:14px 0 0;color:${MUTED}">
              You received this because you enquired at
              <a href="${escapeHtml(KENNEL.siteUrl)}" style="color:${MUTED}">${escapeHtml(KENNEL.domain)}</a>.
            </p>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/**
 * The fraud notice, as its own block.
 *
 * Payment redirection is the single most common way buyers of this kind are
 * defrauded, so it appears in every email that discusses money or next steps —
 * not once at first contact, where it is forgotten by the time it matters.
 */
export function paymentWarningHtml() {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:26px 0 0">
    <tr>
      <td style="background:${INK};border-radius:14px;padding:18px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;color:${CREAM}">
        <span style="display:block;color:#F2A78F;letter-spacing:.09em;font-size:11px;font-weight:700;margin-bottom:6px">HOW WE TAKE PAYMENT</span>
        ${escapeHtml(paymentSafetyText())}
      </td>
    </tr>
  </table>`;
}
