/**
 * How long a sign-in lasts. No imports, so the edge middleware and the
 * node-side session code (lib/auth.ts) read the same numbers.
 *
 * Owner: once signed in to the admin on a device, stay signed in — including
 * when an admin link is opened by tapping an ntfy notification.
 *
 *  - Operator (STAFF / ADMIN) sessions last 90 days and SLIDE: an operator seen
 *    more than a day after the session was last renewed gets a fresh 90 days on
 *    the same row (getSession), and the middleware re-issues the cookie with a
 *    fresh 90-day Max-Age on admin page loads. The role is read from the user
 *    row on every request, so renewal never widens anything. A device left
 *    alone for 90 days signs in again.
 *  - Customer sessions are unchanged: 30 days from sign-in, no renewal.
 *  - The cookie is SameSite=Lax, not Strict: Strict cookies are not sent when
 *    the admin is opened from another app (a notification tap).
 *
 * The session row is the credential. Signing out deletes it (that device);
 * deleting the user's Session rows signs every device out at once.
 */
export const SESSION_COOKIE = "pawhaven_session";

const DAY_MS = 24 * 60 * 60 * 1000;
export const CUSTOMER_SESSION_DAYS = 30;
export const ADMIN_SESSION_DAYS = 90;
export const ADMIN_SESSION_MS = ADMIN_SESSION_DAYS * DAY_MS;
/** Renew at most once a day per session: one UPDATE a day, not one per page. */
export const ADMIN_SESSION_RENEW_AFTER_MS = DAY_MS;

/** True once an operator session was issued/renewed over a day ago and is still live. */
export function adminSessionRenewalDue(
  expiresAt: Date,
  now: number = Date.now(),
): boolean {
  const left = expiresAt.getTime() - now;
  return left > 0 && left < ADMIN_SESSION_MS - ADMIN_SESSION_RENEW_AFTER_MS;
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
