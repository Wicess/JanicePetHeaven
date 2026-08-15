import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { Role, User } from "@prisma/client";

const COOKIE_NAME = "pawhaven_session";
const SESSION_DAYS = 30;

export type SessionUser = Pick<
  User,
  "id" | "email" | "name" | "role" | "image"
>;

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  );

  await db.session.create({
    data: { userId, token, expiresAt },
  });

  const c = await cookies();
  c.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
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
