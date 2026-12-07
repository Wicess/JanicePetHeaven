import { KENNEL } from "@/lib/kennel";
import { escapeHtml, renderEmail } from "@/lib/email-layout";
import { formatCurrency } from "@/lib/utils";

/**
 * The two emails a shop order produces: the team's copy and the buyer's
 * confirmation. Like the contact pair, each returns `{ html, text }` and the
 * action decides recipients and subjects.
 *
 * The buyer's copy confirms what was ordered and where it ships. It does not
 * say a card was charged: checkout takes no payment yet, and an email must
 * never claim more than the data shows.
 */

const site = KENNEL.siteUrl.replace(/\/$/, "");

export interface OrderForEmail {
  number: string;
  email: string;
  name: string;
  items: { productName: string; variantName: string | null; quantity: number; unitPriceCents: number }[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  address: string[];
  notes?: string | null;
  /** One-click magic link into the buyer's account (lib/order-login.ts). */
  accountUrl?: string | null;
}

const MUTED = "#5C5A53";

function itemLabel(i: OrderForEmail["items"][number]) {
  return `${i.productName}${i.variantName ? ` (${i.variantName})` : ""}`;
}

function itemsHtml(o: OrderForEmail) {
  const rows = o.items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 12px 8px 0;vertical-align:top">${i.quantity}× ${escapeHtml(itemLabel(i))}</td>
        <td style="padding:8px 0;text-align:right;white-space:nowrap;vertical-align:top">${escapeHtml(formatCurrency(i.unitPriceCents * i.quantity))}</td>
      </tr>`,
    )
    .join("");
  const total = (label: string, cents: number, strong = false) => `
      <tr>
        <td style="padding:6px 12px 6px 0;color:${strong ? "#11110F" : MUTED};${strong ? "font-weight:600" : ""}">${label}</td>
        <td style="padding:6px 0;text-align:right;${strong ? "font-weight:600" : ""}">${escapeHtml(cents === 0 && label === "Shipping" ? "Free" : formatCurrency(cents))}</td>
      </tr>`;
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-top:1px solid #E4DFD3;margin:0 0 18px">
      ${rows}
      <tr><td colspan="2" style="border-top:1px solid #E4DFD3;padding-top:4px"></td></tr>
      ${total("Subtotal", o.subtotalCents)}
      ${total("Shipping", o.shippingCents)}
      ${total("Total", o.totalCents, true)}
    </table>`;
}

function itemsText(o: OrderForEmail) {
  return [
    ...o.items.map((i) => `${i.quantity}× ${itemLabel(i)} — ${formatCurrency(i.unitPriceCents * i.quantity)}`),
    "",
    `Subtotal: ${formatCurrency(o.subtotalCents)}`,
    `Shipping: ${o.shippingCents === 0 ? "Free" : formatCurrency(o.shippingCents)}`,
    `Total: ${formatCurrency(o.totalCents)}`,
  ].join("\n");
}

const addressHtml = (o: OrderForEmail) => o.address.map(escapeHtml).join("<br>");

/** The "Access your account" line, shown in every buyer email when we have a link. */
function accountLineHtml(o: OrderForEmail) {
  if (!o.accountUrl) return "";
  return `<p style="margin:20px 0 0;font-size:15px">
      <a href="${escapeHtml(o.accountUrl)}" style="color:#C4674B;font-weight:600;text-decoration:none">Access your account →</a>
      <span style="color:${MUTED}"> to track this order and view past ones.</span>
    </p>`;
}

function accountLineText(o: OrderForEmail) {
  return o.accountUrl ? ["", `Access your account: ${o.accountUrl}`] : [];
}

/** Our copy. replyTo is the buyer, so reply answers them. */
export function orderNotificationEmail(o: OrderForEmail) {
  const html = renderEmail({
    preheader: `${o.name} · ${formatCurrency(o.totalCents)} · ${o.items.length} line(s)`,
    heading: `New shop order ${escapeHtml(o.number)}`,
    bodyHtml: `
      <p style="margin:0 0 6px"><strong style="color:#11110F">${escapeHtml(o.name)}</strong> ·
        <a href="mailto:${escapeHtml(o.email)}" style="color:#C4674B">${escapeHtml(o.email)}</a></p>
      <p style="margin:0 0 18px;color:${MUTED}">${addressHtml(o)}</p>
      ${itemsHtml(o)}
      ${o.notes ? `<p style="margin:0 0 6px"><strong style="color:#11110F">Notes:</strong> ${escapeHtml(o.notes)}</p>` : ""}`,
    button: { label: "Open shop orders", href: `${site}/admin/shop` },
  });
  const text = [
    `New shop order ${o.number}`,
    `${o.name} <${o.email}>`,
    ...o.address,
    "",
    itemsText(o),
    o.notes ? `\nNotes: ${o.notes}` : "",
    `\n${site}/admin/shop`,
  ].join("\n");
  return { html, text };
}

/** The buyer's confirmation. Replies come to the shared inbox. */
export function orderConfirmationEmail(o: OrderForEmail) {
  const first = o.name.trim().split(/\s+/)[0] || "there";
  const url = `${site}/orders/${encodeURIComponent(o.number)}`;
  const html = renderEmail({
    preheader: `Order ${o.number} — ${formatCurrency(o.totalCents)}. Here is what you ordered.`,
    heading: `Thanks, ${escapeHtml(first)} — we have your order.`,
    bodyHtml: `
      <p style="margin:0 0 18px">Order <strong style="color:#11110F">${escapeHtml(o.number)}</strong>.
        Questions about it? Just reply to this email.</p>
      ${itemsHtml(o)}
      <p style="margin:0 0 4px"><strong style="color:#11110F">Shipping to</strong></p>
      <p style="margin:0;color:${MUTED}">${addressHtml(o)}</p>
      ${accountLineHtml(o)}`,
    button: { label: "View your order", href: url },
  });
  const text = [
    `Thanks, ${first} — we have your order.`,
    `Order ${o.number}. Questions about it? Just reply to this email.`,
    "",
    itemsText(o),
    "",
    "Shipping to:",
    ...o.address,
    "",
    `View your order: ${url}`,
    ...accountLineText(o),
    "",
    KENNEL.name,
  ].join("\n");
  return { html, text };
}

/**
 * Payment received. Sent when an admin confirms the money arrived (no card is
 * taken online, so this is a human action — see admin/shop/actions.ts). Never
 * sent speculatively: the status has really moved to a paid state.
 */
export function orderPaidEmail(o: OrderForEmail) {
  const first = o.name.trim().split(/\s+/)[0] || "there";
  const url = `${site}/orders/${encodeURIComponent(o.number)}`;
  const html = renderEmail({
    preheader: `Payment received for order ${o.number} — thank you.`,
    heading: `Payment received, ${escapeHtml(first)} — thank you.`,
    bodyHtml: `
      <p style="margin:0 0 18px">We've received payment for order
        <strong style="color:#11110F">${escapeHtml(o.number)}</strong>. It's now being prepared,
        and we'll email you again the moment it ships.</p>
      ${itemsHtml(o)}
      <p style="margin:0 0 4px"><strong style="color:#11110F">Shipping to</strong></p>
      <p style="margin:0;color:${MUTED}">${addressHtml(o)}</p>
      ${accountLineHtml(o)}`,
    button: { label: "View your order", href: url },
  });
  const text = [
    `Payment received, ${first} — thank you.`,
    `We've received payment for order ${o.number}. It's being prepared and we'll email you when it ships.`,
    "",
    itemsText(o),
    "",
    "Shipping to:",
    ...o.address,
    "",
    `View your order: ${url}`,
    ...accountLineText(o),
    "",
    KENNEL.name,
  ].join("\n");
  return { html, text };
}

/**
 * Order shipped. The tracking number is shown only when we actually have one —
 * a "track your order" email with no tracking looks broken and erodes trust.
 */
export function orderShippedEmail(
  o: OrderForEmail,
  shipment: { trackingNumber?: string | null },
) {
  const first = o.name.trim().split(/\s+/)[0] || "there";
  const url = `${site}/orders/${encodeURIComponent(o.number)}`;
  const tracking = shipment.trackingNumber?.trim() || null;
  const trackingHtml = tracking
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:18px 0 0">
         <tr><td style="background:#F2EBE0;border-radius:14px;padding:16px 18px">
           <span style="display:block;color:${MUTED};letter-spacing:.08em;font-size:11px;font-weight:700;margin-bottom:4px">TRACKING NUMBER</span>
           <span style="font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:17px;color:#11110F">${escapeHtml(tracking)}</span>
         </td></tr>
       </table>`
    : "";
  const html = renderEmail({
    preheader: `Order ${o.number} is on the way${tracking ? ` — tracking ${tracking}` : ""}.`,
    heading: `It's on the way, ${escapeHtml(first)}!`,
    bodyHtml: `
      <p style="margin:0 0 6px">Order <strong style="color:#11110F">${escapeHtml(o.number)}</strong> has shipped
        to:</p>
      <p style="margin:0 0 4px;color:${MUTED}">${addressHtml(o)}</p>
      ${trackingHtml}
      ${accountLineHtml(o)}`,
    button: { label: "View your order", href: url },
  });
  const text = [
    `It's on the way, ${first}!`,
    `Order ${o.number} has shipped to:`,
    ...o.address,
    ...(tracking ? ["", `Tracking number: ${tracking}`] : []),
    "",
    `View your order: ${url}`,
    ...accountLineText(o),
    "",
    KENNEL.name,
  ].join("\n");
  return { html, text };
}
