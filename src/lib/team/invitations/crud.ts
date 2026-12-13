/**
 * Team Invitations - CRUD Operations Module
 * 
 * Core invitation operations: create, retrieve, validate, accept, revoke.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { generateInvitationToken, hashToken, normalizeEmail } from "./tokens";

/**
 * Create an invitation
 */
export async function createInvitation(
  supabase: SupabaseClient,
  email: string,
  roleId: string,
  invitedByProfileId: string,
  expirationDays: number = 14
): Promise<{ id: string; token: string; expiresAt: string }> {
  const normalizedEmail = normalizeEmail(email);
  const token = generateInvitationToken();
  const tokenHash = hashToken(token);
  
  // Calculate expiration date
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expirationDays);

  const { data, error } = await supabase
    .from("invitations")
    .insert({
      email: normalizedEmail,
      token_hash: tokenHash,
      role_id: roleId,
      invited_by: invitedByProfileId,
      status: "pending",
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to create invitation: ${error.message}`);

  return {
    id: data.id,
    token,
    expiresAt: expiresAt.toISOString(),
  };
}

/**
 * Get invitation by token hash
 */
export async function getInvitationByToken(
  supabase: SupabaseClient,
  token: string
): Promise<any | null> {
  const tokenHash = hashToken(token);

  const { data, error } = await supabase
    .from("invitations")
    .select("id, email, role_id, status, expires_at, accepted_at")
    .eq("token_hash", tokenHash)
    .single();

  if (error) return null;
  return data;
}

/**
 * Validate invitation token
 */
export async function validateInvitationToken(
  supabase: SupabaseClient,
  token: string
): Promise<{ valid: boolean; error?: string }> {
  const invitation = await getInvitationByToken(supabase, token);

  if (!invitation) {
    return { valid: false, error: "Invitation not found" };
  }

  if (invitation.status === "accepted") {
    return { valid: false, error: "Invitation already used" };
  }

  if (invitation.status === "revoked") {
    return { valid: false, error: "Invitation was revoked" };
  }

  if (invitation.status === "expired") {
    return { valid: false, error: "Invitation has expired" };
  }

  const expiresAt = new Date(invitation.expires_at);
  if (new Date() > expiresAt) {
    return { valid: false, error: "Invitation has expired" };
  }

  return { valid: true };
}

/**
 * Accept an invitation
 */
export async function acceptInvitation(
  supabase: SupabaseClient,
  token: string,
  profileId: string
): Promise<{ id: string; roleId: string }> {
  const tokenHash = hashToken(token);
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("invitations")
    .update({
      status: "accepted",
      profile_id: profileId,
      accepted_at: now,
      updated_at: now,
    })
    .eq("token_hash", tokenHash)
    .eq("status", "pending")
    .select("id, role_id")
    .single();

  if (error) throw new Error(`Failed to accept invitation: ${error.message}`);

  return {
    id: data.id,
    roleId: data.role_id,
  };
}

/**
 * Revoke an invitation
 */
export async function revokeInvitation(
  supabase: SupabaseClient,
  invitationId: string
): Promise<void> {
  const { error } = await supabase
    .from("invitations")
    .update({
      status: "revoked",
      updated_at: new Date().toISOString(),
    })
    .eq("id", invitationId);

  if (error) throw new Error(`Failed to revoke invitation: ${error.message}`);
}
