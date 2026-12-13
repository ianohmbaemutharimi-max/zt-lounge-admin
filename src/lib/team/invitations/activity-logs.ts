/**
 * Team Invitations - Activity Logging Module
 * 
 * Activity log entries for invitation lifecycle events.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeEmail } from "./tokens";

/**
 * Resend invitation (create activity log entry)
 */
export async function logInvitationResent(
  supabase: SupabaseClient,
  invitationId: string,
  profileId: string,
  ipAddress?: string
): Promise<void> {
  await supabase.from("activity_logs").insert({
    profile_id: profileId,
    action: "team_invitation_resent",
    table_name: "invitations",
    record_id: invitationId,
    ip_address: ipAddress,
    created_at: new Date().toISOString(),
  });
}

/**
 * Log invitation creation
 */
export async function logInvitationCreated(
  supabase: SupabaseClient,
  invitationId: string,
  email: string,
  roleId: string,
  profileId: string,
  ipAddress?: string
): Promise<void> {
  await supabase.from("activity_logs").insert({
    profile_id: profileId,
    action: "team_invitation_created",
    table_name: "invitations",
    record_id: invitationId,
    details: JSON.stringify({
      email: normalizeEmail(email),
      role_id: roleId,
      // DO NOT LOG RAW TOKEN
    }),
    ip_address: ipAddress,
    created_at: new Date().toISOString(),
  });
}

/**
 * Log invitation acceptance
 */
export async function logInvitationAccepted(
  supabase: SupabaseClient,
  invitationId: string,
  profileId: string,
  ipAddress?: string
): Promise<void> {
  await supabase.from("activity_logs").insert({
    profile_id: profileId,
    action: "team_invitation_accepted",
    table_name: "invitations",
    record_id: invitationId,
    ip_address: ipAddress,
    created_at: new Date().toISOString(),
  });
}

/**
 * Log invitation revocation
 */
export async function logInvitationRevoked(
  supabase: SupabaseClient,
  invitationId: string,
  profileId: string,
  ipAddress?: string
): Promise<void> {
  await supabase.from("activity_logs").insert({
    profile_id: profileId,
    action: "team_invitation_revoked",
    table_name: "invitations",
    record_id: invitationId,
    ip_address: ipAddress,
    created_at: new Date().toISOString(),
  });
}
