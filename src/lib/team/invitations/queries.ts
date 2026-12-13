/**
 * Team Invitations - Query Module
 * 
 * Query functions for fetching invitations (admin dashboard).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Get invitations for admin dashboard
 */
export async function getInvitations(
  supabase: SupabaseClient,
  filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }
): Promise<any[]> {
  let query = supabase
    .from("invitations")
    .select(
      `
      id,
      email,
      role_id,
      status,
      expires_at,
      accepted_at,
      created_at,
      roles:role_id(name)
    `
    )
    .order("created_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  if (filters?.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }

  const { data, error } = await query;

  if (error) throw new Error(`Failed to fetch invitations: ${error.message}`);
  return data || [];
}
