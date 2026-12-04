"use server";

import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requireAdmin } from "@/lib/admin";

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
    select: { status: true, paidAt: true, shippedAt: true },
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
  revalidatePath("/admin/shop");
  return { ok: true };
}
