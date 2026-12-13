/**
 * Team Invitations - Validation Module
 * 
 * Email existence and pending invitation validation.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { normalizeEmail } from "./tokens";

/**
 * Check if email already exists in active accounts or accepted invitations
 * 
 * Uses auth.users for active accounts (authoritative source) — reached via the
 * GoTrue Admin API because `auth.users` is NOT exposed through PostgREST
 * (.from("auth.users") fails with PGRST205 in every client, service role
 * included) and auth.admin.getUserByEmail is not available in this
 * supabase-js version. `listUsers()` + case-insensitive email match is the
 * established pattern used elsewhere in this codebase.
 * Uses invitations table for accepted invitations (users who completed onboarding)
 */
export async function emailExists(
  supabase: SupabaseClient,
  email: string
): Promise<boolean> {
  const normalizedEmail = normalizeEmail(email);

  // Check if email exists in auth.users (active account)
  try {
    const admin = await getSupabaseAdmin();
    const { data, error } = await admin.auth.admin.listUsers();

    if (error) {
      console.error("[emailExists] auth.users lookup failed:", error.message);
    } else {
      const activeUsers = data?.users || [];
      const hasAccount = activeUsers.some(
        (user) => user.email != null && normalizeEmail(user.email) === normalizedEmail
      );
      if (hasAccount) {
        return true;
      }
    }
  } catch (err) {
    console.error("[emailExists] auth.users lookup threw:", err);
    // Fall through to invitation-only check; never block invitation creation
    // because of an admin API failure.
  }

  // Check if email has an accepted invitation (already completed onboarding)
  const { data: acceptedInvitation, error: invError } = await supabase
    .from("invitations")
    .select("id", { count: "exact" })
    .ilike("email", normalizedEmail)
    .eq("status", "accepted")
    .limit(1);

  if (acceptedInvitation && acceptedInvitation.length > 0) {
    return true;
  }

  return false;
}

/**
 * Check if pending invitation already exists for this email + role
 */
export async function pendingInvitationExists(
  supabase: SupabaseClient,
  email: string,
  roleId: string
): Promise<boolean> {
  const normalizedEmail = normalizeEmail(email);
  
  const { data, error } = await supabase
    .from("invitations")
    .select("id")
    .eq("email", normalizedEmail)
    .eq("role_id", roleId)
    .eq("status", "pending")
    .limit(1);

  if (error) throw new Error(`Failed to check pending invitations: ${error.message}`);
  return data && data.length > 0 ? true : false;
}

/**
 * Get role name by ID
 */
export async function getRoleName(
  supabase: SupabaseClient,
  roleId: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from("roles")
    .select("name")
    .eq("id", roleId)
    .single();

  if (error) return null;
  return data?.name || null;
}
