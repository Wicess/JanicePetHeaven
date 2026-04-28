"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getOrCreateCart } from "@/lib/cart";

export async function addToCart(variantId: string, quantity: number = 1) {
  if (quantity < 1) return { ok: false, error: "Quantity must be at least 1" };

  const variant = await db.productVariant.findUnique({
    where: { id: variantId },
    select: { id: true, inventoryQty: true },
  });
  if (!variant) return { ok: false, error: "Variant not found" };

  const cart = await getOrCreateCart();

  const existing = await db.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });

  const desired = (existing?.quantity ?? 0) + quantity;
  const cap = Math.min(desired, Math.max(1, variant.inventoryQty));

  if (existing) {
    await db.cartItem.update({
      where: { id: existing.id },
      data: { quantity: cap },
    });
  } else {
    await db.cartItem.create({
      data: { cartId: cart.id, variantId, quantity: cap },
    });
  }

  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateCartItem(itemId: string, quantity: number) {
  if (quantity < 1) return removeCartItem(itemId);

  const item = await db.cartItem.findUnique({
    where: { id: itemId },
    include: { variant: { select: { inventoryQty: true } } },
  });
  if (!item) return { ok: false, error: "Item not found" };

  const cap = Math.min(quantity, Math.max(1, item.variant.inventoryQty));

  await db.cartItem.update({
    where: { id: itemId },
    data: { quantity: cap },
  });
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeCartItem(itemId: string) {
  await db.cartItem.delete({ where: { id: itemId } }).catch(() => {});
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true };
}
