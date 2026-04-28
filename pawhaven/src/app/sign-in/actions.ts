"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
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

  const user = await db.user.upsert({
    where: { email: email.toLowerCase() },
    update: name ? { name } : {},
    create: {
      email: email.toLowerCase(),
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
