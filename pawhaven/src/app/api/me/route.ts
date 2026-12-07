import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { getCartItemCount } from "@/lib/cart";
import { db } from "@/lib/db";
import { HINT_CART, HINT_SESSION, hintCookieOptions } from "@/lib/visitor-hint";

/**
 * The per-visitor bits of an otherwise cached page: who is signed in, how
 * many items are in the cart, and which puppies they have saved. Called by
 * the browser only when a hint cookie says there is something to find.
 */
export async function GET() {
  const [user, cartCount] = await Promise.all([getSession(), getCartItemCount()]);
  const savedPetIds = user
    ? (await db.savedPet.findMany({ where: { userId: user.id }, select: { petId: true } })).map((s) => s.petId)
    : [];

  const res = NextResponse.json(
    {
      user: user ? { name: user.name, email: user.email, image: user.image, role: user.role } : null,
      cartCount,
      savedPetIds,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );

  // A stale flag (session expired, cart emptied) is dropped here, so the
  // browser stops asking.
  const c = await cookies();
  // Backfill for sessions and carts that predate the flags.
  if (user && !c.get(HINT_SESSION)) res.cookies.set(HINT_SESSION, "1", hintCookieOptions(30 * 24 * 60 * 60));
  if (c.get("pawhaven_cart") && !c.get(HINT_CART)) res.cookies.set(HINT_CART, "1", hintCookieOptions(30 * 24 * 60 * 60));
  if (!user && c.get(HINT_SESSION)) res.cookies.set(HINT_SESSION, "", hintCookieOptions(0));
  if (cartCount === 0 && c.get(HINT_CART) && !c.get("pawhaven_cart")) res.cookies.set(HINT_CART, "", hintCookieOptions(0));
  return res;
}
