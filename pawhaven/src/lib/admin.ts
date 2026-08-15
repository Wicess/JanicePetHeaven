import { redirect } from "next/navigation";
import { getSession, getSessionSafe, type SessionUser } from "@/lib/auth";
import { ADMIN_ROLES, can, isAdminRole, type Permission } from "@/lib/permissions";

/**
 * Where an unauthenticated operator is sent.
 *
 * Deliberately NOT under /admin. A login page nested inside the admin segment
 * inherits the admin layout, and a layout that guards itself redirect-loops.
 * Keeping it on its own path means the guard has no exception to remember.
 */
export const ADMIN_LOGIN_PATH = "/admin-login";

export { ADMIN_ROLES, can, isAdminRole };
export type { Permission };

/** Thrown by the data-layer guards. Callers translate it into their envelope. */
export class AdminForbiddenError extends Error {
  readonly code = "FORBIDDEN" as const;
  constructor(message = "You do not have permission to do that.") {
    super(message);
    this.name = "AdminForbiddenError";
  }
}

/**
 * Thrown when the guard could not reach the database to answer "who is this?".
 *
 * The admin layout catches this specifically and renders a calm, retrying
 * screen. It has to be a distinct type: `error.tsx` for a segment is rendered
 * *inside* that segment's layout, so an error thrown by the layout itself
 * escapes its own boundary entirely and lands on a raw framework error page.
 * Handling it in the layout is the only place that works.
 */
export class AdminDatastoreError extends Error {
  readonly code = "DATASTORE_UNAVAILABLE" as const;
  constructor(cause?: unknown) {
    super("Could not reach the database to verify the session.");
    this.name = "AdminDatastoreError";
    this.cause = cause;
  }
}

/**
 * Layer 2 / Layer 3 guard — page and action entry point.
 *
 * Redirects rather than throws, because that is what every existing admin page
 * in this codebase already expects. `next/navigation`'s redirect works from
 * both server components and server actions.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const result = await getSessionSafe();

  // A datastore blip is not a sign-out. Bouncing to the login screen here
  // would look to the operator like being randomly logged out mid-task.
  if (result.status === "unavailable") {
    throw new AdminDatastoreError(result.error);
  }
  if (result.status === "anonymous") {
    redirect(`${ADMIN_LOGIN_PATH}?redirectTo=/admin`);
  }
  if (!isAdminRole(result.user.role)) {
    redirect("/account?notice=admin-required");
  }
  return result.user;
}

/**
 * Layer 3 guard for a specific capability.
 *
 * Use this as the first statement of any action that deletes, settles money,
 * changes a role, or writes config. It throws instead of redirecting so the
 * caller can return a proper `{ ok: false }` envelope rather than bouncing an
 * operator mid-form.
 */
export async function requirePermission(
  permission: Permission,
): Promise<SessionUser> {
  const user = await getSession();
  if (!user || !isAdminRole(user.role)) {
    throw new AdminForbiddenError("Sign in as an admin to do that.");
  }
  if (!can(user.role, permission)) {
    throw new AdminForbiddenError(
      "Your account does not have permission for that. Ask an admin.",
    );
  }
  return user;
}

/** True when the session may act. Kept for existing call sites. */
export function isAdmin(user: SessionUser | null): boolean {
  return !!user && isAdminRole(user.role);
}
