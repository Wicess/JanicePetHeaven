import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { getSession, type SessionUser } from "@/lib/auth";

const ADMIN_ROLES: Role[] = ["ADMIN", "STAFF"];

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) {
    redirect("/sign-in?redirectTo=/admin");
  }
  if (!ADMIN_ROLES.includes(user.role)) {
    redirect("/account?notice=admin-required");
  }
  return user;
}

export function isAdmin(user: SessionUser | null): boolean {
  return !!user && ADMIN_ROLES.includes(user.role);
}
