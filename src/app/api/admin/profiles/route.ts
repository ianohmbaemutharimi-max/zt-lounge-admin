/** @format */

/**
 * Admin Profiles API - Migrated to use withAdminRoute
 * GET /api/admin/profiles - List all members with roles/status
 * POST /api/admin/profiles - Create a profile with a role (super_admin only)
 *
 * Response: { data: ProfileMember[] }
 */

import { NextRequest, NextResponse } from "next/server";
import { createGetHandler, createPostHandler, safeDbOperation } from "@/lib/api/handler";
import { dbSelect, dbInsert } from "@/lib/api/db";
import { ProfileCreateSchema } from "@/lib/validation/schemas/profiles";
import { createAdminSupabaseClient } from "@/lib/api/db";

interface ProfileMember {
  profile_id: string;
  auth_user_id: string | null;
  email: string | null;
  full_name: string;
  role_name: string;
  is_active: boolean;
  last_sign_in_at: string | null;
  joined_at: string | null;
}

/**
 * GET /api/admin/profiles
 * List all members with roles/status (super_admin only)
 */
export const GET = createGetHandler("profiles", async (req, {}, session) => {
  try {
    // Fetch profiles joined with roles (RLS lets admins read all)
    const { data: profiles, error: profilesError } = await session.supabase
      .from("profiles")
      .select(
        `id, user_id, full_name, role_id, is_active, created_at, updated_at,
         roles:role_id(name)`
      )
      .order("full_name");

    if (profilesError) {
      console.error("[Profiles API] Failed to fetch profiles:", profilesError);
      return NextResponse.json(
        { error: "Failed to fetch profiles" },
        { status: 500 }
      );
    }

    // Enrich with email + last_sign_in_at from auth.users via admin client
    // (auth.users is not joinable via PostgREST — established pattern from team-directory)
    const adminClient = createAdminSupabaseClient();
    let authUserMap: Record<string, { email: string | null; last_sign_in_at: string | null }> = {};

    try {
      const { data: authUsers, error: authError } = await adminClient.auth.admin.listUsers();
      if (!authError && authUsers?.users) {
        authUserMap = authUsers.users.reduce((acc: any, user: any) => {
          acc[user.id] = { email: user.email ?? null, last_sign_in_at: user.last_sign_in_at ?? null };
          return acc;
        }, {});
      }
    } catch (authErr: any) {
      console.warn("[Profiles API] auth.users lookup failed:", authErr.message);
    }

    const roleNameString = (raw: any): string => {
      if (raw == null) return "";
      if (typeof raw === "string") return raw;
      if (typeof raw === "object" && raw.name) return raw.name;
      return String(raw);
    };

    const members: ProfileMember[] = (profiles || []).map((p: any) => {
      const authData = authUserMap[p.user_id] ?? { email: null, last_sign_in_at: null };
      return {
        profile_id: p.id,
        auth_user_id: p.user_id,
        email: authData.email,
        full_name: p.full_name,
        role_name: roleNameString(p.roles),
        is_active: p.is_active,
        last_sign_in_at: authData.last_sign_in_at,
        joined_at: p.created_at,
      };
    });

    return NextResponse.json({ data: members }, { status: 200 });
  } catch (error: any) {
    console.error("[Profiles API] GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

/**
 * POST /api/admin/profiles
 * Create a new profile with an explicit role assignment (super_admin only)
 */
export const POST = createPostHandler("profiles", ProfileCreateSchema, async (req, {}, session, data) => {
  try {
    const adminClient = createAdminSupabaseClient();
    const { user_id, full_name, role_id, is_active } = data;

    // Validate the role exists
    const { data: role, error: roleError } = await adminClient
      .from("roles")
      .select("id, name")
      .eq("id", role_id)
      .single();

    if (roleError || !role) {
      return NextResponse.json(
        { error: "Invalid role_id" },
        { status: 400 }
      );
    }

    // Check for existing profile for this user
    const { data: existing } = await adminClient
      .from("profiles")
      .select("id")
      .eq("user_id", user_id)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "A profile already exists for this user" },
        { status: 409 }
      );
    }

    const insertResult = await adminClient
      .from("profiles")
      .insert({
        user_id,
        full_name: full_name ?? null,
        role_id,
        is_active: is_active ?? true,
      } as any)
      .select()
      .single();

    const { data: createdProfile, error } = await safeDbOperation(() => Promise.resolve(insertResult.data), "insert");

    if (error) {
      console.error("[Profiles API] POST error:", error);
      return NextResponse.json(
        { error: "Failed to create profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: createdProfile }, { status: 201 });
  } catch (error: any) {
    console.error("[Profiles API] POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
