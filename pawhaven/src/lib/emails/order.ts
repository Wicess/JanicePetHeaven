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
      <p style="margin:0;color:${MUTED}">${addressHtml(o)}</p>`,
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
    "",
    KENNEL.name,
  ].join("\n");
  return { html, text };
}
