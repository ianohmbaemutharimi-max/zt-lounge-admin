/**
 * Team Invitations - RBAC Permissions Module
 * 
 * Role-based access control for team invitations.
 * Defines who can invite whom and validates invitable roles.
 */

// RBAC hierarchy: who can invite whom.
//
// Three-role system: super_admin can invite admin and content_manager roles.
// Admin and content_manager cannot invite other team members.
//
// super_admin is the only inviter and can create both admin and content_manager
// roles — ensuring proper access control hierarchy.
//
// NOTE: this matrix is deliberately NOT the same concept as ADMIN_ROLES
// (src/lib/auth/server.ts). ADMIN_ROLES answers "who may enter the Admin
// application"; INVITE_PERMISSIONS answers "who may invite which role".
// Both remain separate authorization models by design.
const INVITE_PERMISSIONS: Record<string, string[]> = {
  super_admin: ["admin", "content_manager"],
  admin: [],
  content_manager: [],
};

/**
 * Roles an invitation may ever grant, in the three-role staff model.
 * Mirrors INVITE_PERMISSIONS.targets and is enforced again inside the
 * accept_team_invitation RPC so the database refuses any other value.
 */
export const INVITABLE_STAFF_ROLES = ["admin", "content_manager"] as const;

/**
 * Check if current user can invite a specific role
 */
export function canInviteRole(currentUserRole: string, targetRole: string): boolean {
  const allowedRoles = INVITE_PERMISSIONS[currentUserRole] || [];
  return allowedRoles.includes(targetRole);
}
