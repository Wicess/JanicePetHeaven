import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { KNOWN_EMAIL_COOKIE, KNOWN_EMAIL_MAX_AGE } from "@/lib/chat/visitor-cookie";

/**
 * An email this browser already gave the site, so the chat does not ask for
 * it again: the known-email cookie (set whenever a lead, contact, newsletter
 * or checkout form records a conversion — lib/analytics/visitor.ts), then a
 * signed-in account. It only FILLS the chat's email; it unlocks nothing,
 * because a thread is never found by email (lib/chat/core.ts).
 */
const emailSchema = z.string().trim().toLowerCase().email().max(320);

export async function getKnownEmail(): Promise<string | null> {
  const parsed = emailSchema.safeParse((await cookies()).get(KNOWN_EMAIL_COOKIE)?.value ?? "");
  if (parsed.success) return parsed.data;
  try {
    const user = await getSession();
    const fromSession = emailSchema.safeParse(user?.email ?? "");
    return fromSession.success ? fromSession.data : null;
  } catch {
    return null;
  }
}

/** Remember an address the visitor typed into one of the site's forms. Never throws. */
export async function rememberKnownEmail(raw: string | null | undefined): Promise<void> {
  const parsed = emailSchema.safeParse(raw ?? "");
  if (!parsed.success) return;
  try {
    (await cookies()).set(KNOWN_EMAIL_COOKIE, parsed.data, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: KNOWN_EMAIL_MAX_AGE,
    });
  } catch {
    // Outside a Server Action or route, cookies are read-only.
  }
}
