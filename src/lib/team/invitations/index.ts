/**
 * Team Invitations Service - Module Exports
 * 
 * Centralized service for managing team invitations.
 */

// Permissions & RBAC
export { INVITABLE_STAFF_ROLES, canInviteRole } from "./permissions";

// Token & Email Utilities
export { generateInvitationToken, hashToken, normalizeEmail } from "./tokens";

// Validation
export {
  emailExists,
  pendingInvitationExists,
  getRoleName,
} from "./validation";

// CRUD Operations
export {
  createInvitation,
  getInvitationByToken,
  validateInvitationToken,
  acceptInvitation,
  revokeInvitation,
} from "./crud";

// Activity Logging
export {
  logInvitationResent,
  logInvitationCreated,
  logInvitationAccepted,
  logInvitationRevoked,
} from "./activity-logs";

// Queries
export { getInvitations } from "./queries";
