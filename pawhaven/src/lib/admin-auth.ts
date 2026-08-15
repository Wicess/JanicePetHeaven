import "server-only";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";
import { isAdminRole } from "@/lib/permissions";

/**
 * Admin credential handling.
 *
 * The public sign-in at /sign-in is passwordless and stays that way — a buyer
 * types an email to check on their puppy. This module exists solely for the
 * operator side, where "type any email to become an admin" was the previous
 * behaviour and is not a defensible one.
 */

/**
 * bcrypt cost. 12 is roughly 250ms on current hardware — slow enough to make
 * offline cracking expensive, fast enough that a human logging in does not
 * notice. Raise it, never lower it.
 */
const BCRYPT_COST = 12;

/**
 * Compared against when no user is found, so a request for a non-existent
 * account costs the same wall-clock time as one for a real account. Without
 * this, response timing alone enumerates valid admin emails.
 */
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_COST);

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

export function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "anonymous"
  );
}

export type AuthOutcome =
  | { ok: true; userId: string }
  /** Wrong email, wrong password, or an account with no password set. */
  | { ok: false; reason: "invalid" }
  /** Credentials were right but the account is not staff or admin. */
  | { ok: false; reason: "not-authorized" }
  | { ok: false; reason: "rate-limited"; retryAfterMinutes: number };

/**
 * Verifies an admin credential pair.
 *
 * Rate-limited on two independent keys. The per-IP limit stops one machine
 * grinding through passwords; the per-email limit is the one that matters
 * against credential stuffing, where the same account is attacked from a
 * rotating pool of addresses and no single IP ever looks busy.
 *
 * Both degrade OPEN when Upstash is not configured (see checkRateLimit) — an
 * infrastructure blip must never lock an operator out of their own admin.
 */
export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<AuthOutcome> {
  const normalizedEmail = email.trim().toLowerCase();
  const ip = await clientIp();

  const [byIp, byEmail] = await Promise.all([
    checkRateLimit(`admin-login:ip:${ip}`, 8, "15m"),
    checkRateLimit(`admin-login:email:${normalizedEmail}`, 5, "15m"),
  ]);

  const blocked = [byIp, byEmail].find((r) => !r.ok);
  if (blocked) {
    const ms = Math.max(0, blocked.resetAtMs - Date.now());
    return {
      ok: false,
      reason: "rate-limited",
      retryAfterMinutes: Math.max(1, Math.ceil(ms / 60_000)),
    };
  }

  const user = await db.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, role: true, passwordHash: true },
  });

  // Always run a comparison, even with no user and even when the account has
  // no password set, so all three paths cost the same.
  const matches = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !user.passwordHash || !matches) {
    return { ok: false, reason: "invalid" };
  }

  // Correct credentials on a non-admin account. Distinguished from "invalid"
  // only AFTER the password checks out, so this cannot be used to probe roles.
  if (!isAdminRole(user.role)) {
    return { ok: false, reason: "not-authorized" };
  }

  await db.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return { ok: true, userId: user.id };
}
