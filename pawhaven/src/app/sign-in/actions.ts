"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { isAdminRole } from "@/lib/permissions";
import { guardFormSubmission } from "@/lib/security";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  name: z.string().optional(),
  redirectTo: z.string().optional(),
});

export type SignInState =
  | { ok: false; error?: string }
  | { ok: true };

export async function signInAction(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const guard = await guardFormSubmission(formData, {
    scope: "sign-in",
    limit: { max: 10, window: "10m" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const parsed = schema.safeParse({
    email: formData.get("email"),
    name: formData.get("name") ?? undefined,
    redirectTo: formData.get("redirectTo") ?? undefined,
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const { email, name, redirectTo } = parsed.data;

  const normalizedEmail = email.toLowerCase();

  /*
   * The customer sign-in is passwordless by design — a buyer types an email to
   * check on their puppy and we accept it. That is fine for an ADOPTER and
   * unacceptable for anyone who can reach /admin: before this check, typing a
   * known staff address into the public form minted a full admin session and
   * walked straight past the credentialed login.
   *
   * Operators authenticate at /admin-login with a password. This path must
   * refuse them outright rather than downgrade them, because silently signing
   * someone in as a lesser role is its own confusing failure.
   */
  const existing = await db.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, role: true },
  });

  if (existing && isAdminRole(existing.role)) {
    return {
      ok: false,
      error:
        "This is a staff account. Please sign in at /admin-login instead.",
    };
  }

  const user = existing
    ? await db.user.update({
        where: { id: existing.id },
        data: name ? { name } : {},
      })
    : await db.user.create({
        data: {
          email: normalizedEmail,
          name: name || null,
          role: "ADOPTER",
        },
      });

  await createSession(user.id);

  redirect(safeRedirect(redirectTo) ?? "/account");
}

function safeRedirect(input: string | undefined): string | null {
  if (!input) return null;
  if (!input.startsWith("/")) return null;
  if (input.startsWith("//")) return null;
  return input;
}
