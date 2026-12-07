import "server-only";
import { db } from "@/lib/db";
import { isAdminRole } from "@/lib/permissions";
import type { Role } from "@prisma/client";

export type CustomerAccount = {
  id: string;
  email: string;
  role: Role;
  /** True for STAFF/ADMIN: the caller must NOT open a public session for them. */
  isAdmin: boolean;
};

/**
 * Find or create the passwordless buyer account for an email — the same model
 * as /sign-in (see lib/auth.ts and src/app/sign-in/actions.ts): an ADOPTER
 * proven only by the email they gave at checkout, no password.
 *
 * Staff/admin accounts are returned (so the order can still be linked to them)
 * but flagged `isAdmin: true`, so a checkout never silently opens a downgraded
 * public session for an operator — the same refusal signInAction makes.
 *
 * Best-effort name backfill, and it never throws the order flow: a failure to
 * touch the account must not lose a placed order.
 */
export async function ensureCustomerUser(input: {
  email: string;
  name?: string | null;
}): Promise<CustomerAccount> {
  const email = input.email.trim().toLowerCase();
  const name = input.name?.trim() || null;

  const existing = await db.user.findUnique({
    where: { email },
    select: { id: true, role: true, name: true },
  });

  if (existing) {
    if (!existing.name && name) {
      await db.user.update({ where: { id: existing.id }, data: { name } }).catch(() => {});
    }
    return { id: existing.id, email, role: existing.role, isAdmin: isAdminRole(existing.role) };
  }

  const created = await db.user.create({
    data: { email, name, role: "ADOPTER" },
    select: { id: true, role: true },
  });
  return { id: created.id, email, role: created.role, isAdmin: false };
}
