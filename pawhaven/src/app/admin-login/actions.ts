"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession } from "@/lib/auth";
import { authenticateAdmin } from "@/lib/admin-auth";
import { ADMIN_SESSION_DAYS } from "@/lib/session-policy";

const schema = z.object({
  email: z.string().trim().min(1, "Enter your username or email"),
  password: z.string().min(1, "Enter your password"),
  redirectTo: z.string().optional(),
});

export type AdminLoginState = { error?: string };

/**
 * Only admin paths are accepted as a post-login destination. Without this an
 * open redirect is one crafted link away, and a login page is exactly where
 * someone would aim one.
 */
function safeRedirect(input: string | undefined): string {
  if (!input) return "/admin";
  if (!input.startsWith("/admin")) return "/admin";
  if (input.startsWith("//")) return "/admin";
  return input;
}

export async function adminLoginAction(
  _prev: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    redirectTo: formData.get("redirectTo") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { email, password, redirectTo } = parsed.data;
  const outcome = await authenticateAdmin(email, password);

  if (!outcome.ok) {
    switch (outcome.reason) {
      case "rate-limited":
        return {
          error: `Too many attempts. Try again in ${outcome.retryAfterMinutes} minute${outcome.retryAfterMinutes === 1 ? "" : "s"}.`,
        };
      case "not-authorized":
        // The credentials were correct, but this account is not staff or
        // admin. No session was ever created for it, so there is nothing to
        // sign back out — the check happens before the cookie is issued.
        return {
          error: "This account is not authorized for admin access.",
        };
      case "invalid":
      default:
        // Identical for "no such user", "no password set" and "wrong
        // password". Anything more specific enumerates operator accounts.
        return { error: "Invalid credentials." };
    }
  }

  // 90 days, renewed while in use: once signed in on a device, the operator
  // stays signed in (including from an ntfy notification tap).
  await createSession(outcome.userId, ADMIN_SESSION_DAYS);
  redirect(safeRedirect(redirectTo));
}

/**
 * Ends the operator session, then redirects — deliberately two statements.
 *
 * A combined "destroy and redirect" call races on some hosts: the redirect is
 * emitted before the Set-Cookie clearing the session has been flushed, and the
 * operator lands back on a page that still thinks they are signed in. Awaiting
 * the destroy first makes the ordering explicit.
 *
 * It is also a POST-only server action rather than the GET route the shell used
 * to link to, because a GET sign-out can be fired by any third-party image tag.
 */
export async function adminSignOutAction() {
  await destroySession();
  redirect(ADMIN_LOGIN_REDIRECT);
}

const ADMIN_LOGIN_REDIRECT = "/admin-login";
