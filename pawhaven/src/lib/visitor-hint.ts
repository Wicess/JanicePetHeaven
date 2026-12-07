/**
 * Readable "this browser has a login / a cart" flags.
 *
 * Public pages are served from the edge cache, so they cannot read the
 * httpOnly session and cart cookies while rendering. Instead the browser asks
 * /api/me for the header's account and cart state, but only when one of these
 * flags says there is something to ask about: an anonymous visitor (almost
 * everyone) costs no function call and wakes no database.
 *
 * They hold no secret, just "1", and are set and cleared beside the real
 * cookies in lib/auth.ts and lib/cart.ts.
 */
export const HINT_SESSION = "jph_s";
export const HINT_CART = "jph_c";

export function hintCookieOptions(maxAgeSeconds: number) {
  return {
    path: "/",
    maxAge: maxAgeSeconds,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    httpOnly: false,
  };
}
