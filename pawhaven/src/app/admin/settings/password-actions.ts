"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { hashPassword, verifyPassword } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/security";
import { SESSION_COOKIE } from "@/lib/session-policy";

export type PasswordState =
  | { status: "idle" }
  | { status: "saved"; signedOutOthers: number }
  | { status: "error"; message: string; field?: "current" | "next" | "confirm" };

const schema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z
      .string()
      .min(10, "Use at least 10 characters")
      .max(128, "Use 128 characters or fewer"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, {
    message: "The two new passwords don't match",
    path: ["confirm"],
  })
  .refine((v) => v.next !== v.current, {
    message: "Choose a password different from the current one",
    path: ["next"],
  });

/**
 * Changes the signed-in operator's OWN password. Every admin role may do
 * this for themselves; nobody can change another account's password here.
 *
 * The current password is required, so a session left open on a shared
 * device cannot be used to lock the owner out. On success every other
 * session for the account is revoked; this device stays signed in.
 */
export async function changeOwnPassword(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const admin = await requireAdmin();

  const parsed = schema.safeParse({
    current: formData.get("current") ?? "",
    next: formData.get("next") ?? "",
    confirm: formData.get("confirm") ?? "",
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      status: "error",
      message: issue?.message ?? "Please check the form.",
      field: issue?.path[0] as "current" | "next" | "confirm" | undefined,
    };
  }

  // Same budget as the login form: guessing the current password here must
  // be no easier than guessing it at /admin-login.
  const limit = await checkRateLimit(`admin-password:${admin.id}`, 5, "15m");
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil((limit.resetAtMs - Date.now()) / 60_000));
    return {
      status: "error",
      message: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    };
  }

  const user = await db.user.findUnique({
    where: { id: admin.id },
    select: { passwordHash: true },
  });
  if (!user?.passwordHash || !(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { status: "error", message: "Your current password is not correct.", field: "current" };
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const passwordHash = await hashPassword(parsed.data.next);

  const [, revoked] = await db.$transaction([
    db.user.update({ where: { id: admin.id }, data: { passwordHash } }),
    db.session.deleteMany({ where: { userId: admin.id, token: { not: token } } }),
  ]);

  return { status: "saved", signedOutOthers: revoked.count };
}
