/**
 * Role → permission map, implementing the role matrix in ADMIN-BLUEPRINT.md §6.
 *
 * Before this existed, `ADMIN_ROLES = ["ADMIN", "STAFF"]` was the entire model:
 * STAFF could delete a puppy, confirm a deposit and edit the kennel's published
 * licence number exactly as an ADMIN could. The two rows that matter here are
 * `settlement:confirm` and `config:write` — one moves money, the other
 * publishes a federal registration number — and neither belongs to a day
 * operator.
 *
 * Permissions are coarse and resource-scoped on purpose. Fine-grained
 * per-record ACLs are a different (and much larger) product; this is the
 * smallest model that expresses the matrix honestly.
 */

import type { Role } from "@prisma/client";

export type Permission =
  /** Puppies, media, medical and vaccination records. */
  | "entity:read"
  | "entity:write"
  | "entity:delete"
  /** Breed programs. */
  | "taxonomy:read"
  | "taxonomy:write"
  /** Leads, applications, reservations — everything except confirming money. */
  | "transaction:read"
  | "transaction:write"
  /** Declaring that funds landed, and issuing refunds. Admin only. */
  | "settlement:confirm"
  /** People: buyers, fosters, volunteers. */
  | "actor:read"
  | "actor:write"
  /** Blog, events, subscribers, shop. */
  | "content:read"
  | "content:write"
  | "content:delete"
  /** Kennel settings and secrets. Admin only. */
  | "config:read"
  | "config:write"
  /** Changing someone's role. Admin only. */
  | "role:write"
  /** The activity log. Admin only. */
  | "audit:read";

/** Everything. Held only by ADMIN. */
const WILDCARD = "*" as const;

type Grant = Permission | typeof WILDCARD;

const ROLE_PERMISSIONS: Record<Role, Grant[]> = {
  ADMIN: [WILDCARD],

  // A day operator: runs the pipeline, cannot settle money, cannot delete,
  // cannot touch config or roles, cannot read the audit log.
  STAFF: [
    "entity:read",
    "entity:write",
    "taxonomy:read",
    "transaction:read",
    "transaction:write",
    "actor:read",
    "content:read",
    "content:write",
  ],

  // Non-admin roles hold no admin permissions at all. They are listed
  // explicitly rather than defaulted so adding a Role to the enum is a
  // compile error here rather than a silent grant of nothing — or worse, a
  // silent grant of something.
  VOLUNTEER: [],
  FOSTER: [],
  ADOPTER: [],
};

/** Roles allowed through the admin route guard at all. */
export const ADMIN_ROLES: Role[] = (Object.keys(ROLE_PERMISSIONS) as Role[])
  .filter((role) => ROLE_PERMISSIONS[role].length > 0);

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  const grants = ROLE_PERMISSIONS[role];
  if (!grants) return false;
  return grants.includes(WILDCARD) || grants.includes(permission);
}

export function isAdminRole(role: Role | null | undefined): boolean {
  return !!role && ADMIN_ROLES.includes(role);
}

/** Operator-facing label for a role. */
export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Admin",
  STAFF: "Staff",
  VOLUNTEER: "Volunteer",
  FOSTER: "Foster",
  ADOPTER: "Buyer",
};
