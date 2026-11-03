import "server-only";
import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "@/lib/auth";
import { can, isAdminRole, type Permission } from "@/lib/permissions";

/**
 * Every admin chat endpoint re-checks the session AND the permission itself.
 * These are public HTTP endpoints serving customers' private conversations;
 * the inbox page sitting behind the admin layout says nothing about who calls
 * an API route directly.
 *
 * Chat rides the existing permissions: reading and replying are the lead
 * pipeline's `transaction:read` / `transaction:write` (ADMIN and STAFF);
 * deleting a whole conversation is `entity:delete` (ADMIN only — STAFF
 * "cannot delete", lib/permissions.ts).
 */
export async function requireChatAdmin(
  permission: Permission = "transaction:read",
): Promise<{ ok: true; user: SessionUser } | { ok: false; response: NextResponse }> {
  let user: SessionUser | null;
  try {
    user = await getSession();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Database unavailable" }, { status: 503 }),
    };
  }
  if (!user || !isAdminRole(user.role)) {
    return { ok: false, response: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  }
  if (!can(user.role, permission)) {
    return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true, user };
}
