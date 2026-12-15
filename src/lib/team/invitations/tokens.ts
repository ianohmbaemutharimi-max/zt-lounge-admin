/**
 * Team Invitations - Token & Email Utilities Module
 * 
 * Cryptographic token generation and email normalization utilities.
 */

import { createHash, randomBytes } from "crypto";

/**
 * Generate a cryptographically secure random token
 */
export function generateInvitationToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Hash a token using SHA256
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Normalize email address (lowercase, trim)
 */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}
