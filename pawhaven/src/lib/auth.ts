import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { Role, User } from "@prisma/client";
import { isAdminRole } from "@/lib/permissions";
import {
  ADMIN_SESSION_MS,
  CUSTOMER_SESSION_DAYS,
  SESSION_COOKIE,
  adminSessionRenewalDue,
  sessionCookieOptions,
} from "@/lib/session-policy";
import { HINT_SESSION, hintCookieOptions } from "@/lib/visitor-hint";

const COOKIE_NAME = SESSION_COOKIE;

export type SessionUser = Pick<
  User,
  "id" | "email" | "name" | "role" | "image"
>;

/**
 * Open a session. `days` is 30 for customers; the admin sign-in passes 90 (see
 * lib/session-policy.ts — operator sessions also renew while in use).
 */
export async function createSession(
  userId: string,
  days: number = CUSTOMER_SESSION_DAYS,
) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await db.session.create({
    data: { userId, token, expiresAt },
  });

  const c = await cookies();
  // Lax, not Strict: a tap on an ntfy notification opens the admin from
  // another app, and Strict cookies are not sent then.
  c.set(COOKIE_NAME, token, sessionCookieOptions(days * 24 * 60 * 60));
  c.set(HINT_SESSION, "1", hintCookieOptions(days * 24 * 60 * 60));
}

/**
 * Session read that distinguishes "nobody is signed in" from "we could not
 * find out".
 *
 * Those two are not the same and must not be collapsed: treating an
 * unreachable database as "anonymous" would bounce a signed-in operator to the
 * login screen every time Neon woke from idle-suspend, which looks exactly
 * like being randomly signed out. Callers decide what to do with `unavailable`.
 */
export type SessionResult =
  | { status: "ok"; user: SessionUser }
  | { status: "anonymous" }
  | { status: "unavailable"; error: unknown };

export async function getSessionSafe(): Promise<SessionResult> {
  try {
    const user = await getSession();
    return user ? { status: "ok", user } : { status: "anonymous" };
  } catch (error) {
    console.error("[auth] session lookup failed", error);
    return { status: "unavailable", error };
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const c = await cookies();
  const token = c.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { token },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          image: true,
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  // Keep an operator who is using the site signed in: a session last renewed
  // over a day ago gets a fresh 90 days on the same row. At most one write a
  // day per session; a failed renewal never fails the read.
  if (
    isAdminRole(session.user.role) &&
    adminSessionRenewalDue(session.expiresAt)
  ) {
    await db.session
      .updateMany({
        where: { id: session.id, expiresAt: { gt: new Date() } },
        data: { expiresAt: new Date(Date.now() + ADMIN_SESSION_MS) },
      })
      .catch(() => {});
  }

  return session.user;
}

export async function destroySession() {
  const c = await cookies();
  const token = c.get(COOKIE_NAME)?.value;
  if (token) {
    await db.session
      .deleteMany({ where: { token } })
      .catch(() => {});
  }
  c.delete(COOKIE_NAME);
  c.delete(HINT_SESSION);
}

export async function requireSession(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export function hasRole(user: SessionUser | null, ...roles: Role[]) {
  if (!user) return false;
  return roles.includes(user.role);
}
