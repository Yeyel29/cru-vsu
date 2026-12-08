import type { ManageableRole, UserRole } from "@/types/database";

const MANAGEABLE_ROLES = new Set<ManageableRole>([
  "disciple",
  "discipler",
  "admin",
]);

export function isManageableRole(value: string): value is ManageableRole {
  return MANAGEABLE_ROLES.has(value as ManageableRole);
}

/**
 * Returns true whenever a role transition grants or revokes admin privileges
 * and must be confirmed in an explicit confirmation dialog.
 */
export function requiresAdminConfirmation(
  oldRole: UserRole,
  newRole: ManageableRole
): boolean {
  return oldRole !== newRole && (oldRole === "admin" || newRole === "admin");
}
