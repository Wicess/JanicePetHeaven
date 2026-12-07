import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { HINT_CART, hintCookieOptions } from "@/lib/visitor-hint";

const COOKIE_NAME = "pawhaven_cart";
const COOKIE_DAYS = 30;

export interface CartItemView {
  id: string;
  variantId: string;
  productSlug: string;
  productName: string;
  variantName: string;
  unitPriceCents: number;
  quantity: number;
  inventoryQty: number;
  image: string | null;
}

export interface CartView {
  id: string;
  items: CartItemView[];
  subtotalCents: number;
  itemCount: number;
}

export async function getCartId(): Promise<string | null> {
  const c = await cookies();
  return c.get(COOKIE_NAME)?.value ?? null;
}

export async function getOrCreateCart(): Promise<{ id: string }> {
  const c = await cookies();
  const existingId = c.get(COOKIE_NAME)?.value;
  if (existingId) {
    const found = await db.cart.findUnique({ where: { id: existingId } });
    if (found) return { id: found.id };
  }

  const session = await getSession();
  const cart = await db.cart.create({
    data: {
      userId: session?.id ?? null,
      sessionId: randomBytes(16).toString("hex"),
    },
  });

  c.set(COOKIE_NAME, cart.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(Date.now() + COOKIE_DAYS * 24 * 60 * 60 * 1000),
  });
  c.set(HINT_CART, "1", hintCookieOptions(COOKIE_DAYS * 24 * 60 * 60));

  return { id: cart.id };
}

export async function loadCart(): Promise<CartView | null> {
  const id = await getCartId();
  if (!id) return null;

  const cart = await db.cart.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          variant: {
            include: { product: { select: { slug: true, name: true, images: true } } },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!cart) return null;

  const items: CartItemView[] = cart.items.map((it) => ({
    id: it.id,
    variantId: it.variantId,
    productSlug: it.variant.product.slug,
    productName: it.variant.product.name,
    variantName: it.variant.name,
    unitPriceCents: it.variant.priceCents,
    quantity: it.quantity,
    inventoryQty: it.variant.inventoryQty,
    image: it.variant.product.images[0] ?? null,
  }));

  const subtotalCents = items.reduce(
    (s, i) => s + i.unitPriceCents * i.quantity,
    0,
  );
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  return { id: cart.id, items, subtotalCents, itemCount };
}

export async function getCartItemCount(): Promise<number> {
  const id = await getCartId();
  if (!id) return 0;
  const cart = await db.cart.findUnique({
    where: { id },
    include: { items: { select: { quantity: true } } },
  });
  if (!cart) return 0;
  return cart.items.reduce((s, i) => s + i.quantity, 0);
}

export async function clearCartCookie() {
  const c = await cookies();
  c.delete(COOKIE_NAME);
  c.delete(HINT_CART);
}
