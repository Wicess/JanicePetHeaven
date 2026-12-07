"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requireAdmin } from "@/lib/admin";
import { sendEmail } from "@/lib/email";
import { KENNEL } from "@/lib/kennel";
import { accountAccessUrl } from "@/lib/order-login";
import { orderPaidEmail, orderShippedEmail, type OrderForEmail } from "@/lib/emails/order";

const STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "PAID",
  "FULFILLED",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
  "REFUNDED",
];

/**
 * Move an order along by hand. No card is taken online, so "Paid" is a person
 * confirming the money arrived — the same rule as a puppy deposit, and
 * restricted to admins for the same reason.
 */
export async function setOrderStatus(
  orderId: string,
  status: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  if (!STATUSES.includes(status as OrderStatus)) return { ok: false, error: "Unknown status." };
  const next = status as OrderStatus;
  if ((next === "PAID" || next === "REFUNDED") && !can(admin.role, "settlement:confirm")) {
    return { ok: false, error: "Only an admin can confirm or refund a payment." };
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    select: {
      status: true,
      paidAt: true,
      shippedAt: true,
      number: true,
      email: true,
      trackingNumber: true,
      subtotalCents: true,
      shippingCents: true,
      totalCents: true,
      shippingName: true,
      shippingLine1: true,
      shippingLine2: true,
      shippingCity: true,
      shippingState: true,
      shippingPostalCode: true,
      items: {
        select: { productName: true, variantName: true, quantity: true, unitPriceCents: true },
      },
    },
  });
  if (!order) return { ok: false, error: "That order no longer exists." };

  const now = new Date();
  const paidStates: OrderStatus[] = ["PAID", "FULFILLED", "SHIPPED", "DELIVERED"];
  await db.order.update({
    where: { id: orderId },
    data: {
      status: next,
      ...(paidStates.includes(next) && !order.paidAt ? { paidAt: now } : {}),
      ...(next === "PENDING" ? { paidAt: null } : {}),
      ...((next === "SHIPPED" || next === "DELIVERED") && !order.shippedAt ? { shippedAt: now } : {}),
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "order.status",
      entity: "Order",
      entityId: orderId,
      metadata: { from: order.status, to: next },
    },
  });

  // Tell the buyer when money is confirmed or the parcel ships — only on the
  // real first transition, and best-effort so a mail hiccup never fails the
  // status change. (No card is charged online; "paid" is a person confirming.)
  const becamePaid = next === "PAID" && !order.paidAt;
  const becameShipped = next === "SHIPPED" && !order.shippedAt;
  if (becamePaid || becameShipped) {
    const forEmail: OrderForEmail = {
      number: order.number,
      email: order.email,
      name: order.shippingName || "there",
      items: order.items.map((i) => ({
        productName: i.productName,
        variantName: i.variantName ?? null,
        quantity: i.quantity,
        unitPriceCents: i.unitPriceCents,
      })),
      subtotalCents: order.subtotalCents,
      shippingCents: order.shippingCents,
      totalCents: order.totalCents,
      address: [
        order.shippingName ?? "",
        order.shippingLine1 ?? "",
        ...(order.shippingLine2 ? [order.shippingLine2] : []),
        `${order.shippingCity ?? ""}, ${order.shippingState ?? ""} ${order.shippingPostalCode ?? ""}`.trim(),
      ].filter(Boolean),
      accountUrl: accountAccessUrl(order.email, `/orders/${order.number}`),
    };
    after(async () => {
      try {
        if (becamePaid) {
          await sendEmail({
            to: order.email,
            subject: `Payment received — order ${order.number}`,
            ...orderPaidEmail(forEmail),
            replyTo: KENNEL.inboxEmail,
          });
        } else {
          await sendEmail({
            to: order.email,
            subject: `Your order ${order.number} is on the way`,
            ...orderShippedEmail(forEmail, { trackingNumber: order.trackingNumber }),
            replyTo: KENNEL.inboxEmail,
          });
        }
      } catch (err) {
        console.error(`[admin/shop] ${next} email failed for ${order.number}`, err);
      }
    });
  }

  revalidatePath("/admin/shop");
  return { ok: true };
}
