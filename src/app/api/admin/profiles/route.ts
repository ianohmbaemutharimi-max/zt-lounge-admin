/**
 * Admin Profiles API
 * GET /api/admin/profiles - List all members with roles/status
 * POST /api/admin/profiles - Create a profile with a role (super_admin only)
 *
 * Response: { data: ProfileMember[] }
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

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

export async function GET(req: NextRequest) {
  try {
    const authResult = await getServerSession(req);
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { session } = authResult;

    // Only admin and super_admin can view all profiles
    if (!["admin", "super_admin"].includes(session.user.role)) {
      return NextResponse.json(
        { error: "You don't have permission to view profiles" },
        { status: 403 }
      );
    }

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
    const adminClient = await getSupabaseAdmin();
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
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/profiles
 * Create a new profile with an explicit role assignment.
 * Only super_admin can add a role to a new profile.
 */
export async function POST(req: NextRequest) {
  try {
    const authResult = await getServerSession(req);
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { session } = authResult;

    // Only super_admin can add a role to a profile
    if (session.user.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only the Super Admin can add a role to a profile" },
        { status: 403 }
      );
    }

    const admin = await getSupabaseAdmin();
    const body = await req.json();
    const { user_id, full_name, role_id, is_active } = body;

    if (!user_id || !role_id) {
      return NextResponse.json(
        { error: "user_id and role_id are required" },
        { status: 400 }
      );
    }

    // Validate the role exists
    const { data: role, error: roleError } = await admin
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
    const { data: existing } = await admin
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

    const { data, error } = await admin
      .from("profiles")
      .insert({
        id: user_id, // use auth user id as profile id (matches auth.uid())
        user_id,
        full_name: full_name ?? null,
        role_id,
        is_active: is_active ?? true,
      })
      .select()
      .single();

    if (error) {
      console.error("[Profiles API] POST error:", error);
      return NextResponse.json(
        { error: "Failed to create profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error: any) {
    console.error("[Profiles API] POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
