import { NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { safeDbOperation } from "@/lib/api/db";
import { createInvitation } from "@/lib/team/invitations/crud";
import { emailExists, pendingInvitationExists, getRoleName } from "@/lib/team/invitations/validation";
import { normalizeEmail } from "@/lib/team/invitations/tokens";
import { z } from "zod";

const InviteSchema = z.object({
  email: z.string().min(1, "Email is required").email("Valid email required"),
  role_id: z.string().min(1, "Role is required"),
});

const RoleUpdateSchema = z.object({
  role_id: z.string().min(1, "Role is required"),
});

const StatusUpdateSchema = z.object({
  is_active: z.boolean("is_active must be a boolean"),
});
export const GET = withSuperAdminAuth(async () => {
  try {
    const { data, error } = await safeDbOperation(async () => {
      const supabase = await getSupabaseServer();

      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          email,
          role_id,
          is_active,
          roles:role_id(name)
        `)
        .order("full_name", { ascending: true });

      if (error) throw error;

      return { data: (data ?? []).map((profile: any) => ({
        id: profile.id,
        full_name: profile.full_name,
        role_id: profile.role_id,
        role_name: profile.roles?.name ?? null,
        is_active: profile.is_active,
      })) };
    });

    if (error) {
      console.error("[GET /api/admin/staff]", error);
      return NextResponse.json(
        { error: "Unable to retrieve staff records." },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (error) {
    console.error("[GET /api/admin/staff]", error);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
});
export const POST = withSuperAdminAuth(async (req) => {
  try {
    const body = await req.json();
    const validated = InviteSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed: " + (validated.error.issues[0]?.message ?? "Invalid data") },
        { status: 400 }
      );
    }

    const { email, role_id } = validated.data;
    const normalizedEmail = normalizeEmail(email);

    const supabase = await getSupabaseServer();

    // Validate role exists in database
    const roleName = await getRoleName(supabase, role_id);
    if (!roleName) {
      return NextResponse.json(
        { error: "Invalid role ID" },
        { status: 400 }
      );
    }

    // Check if email already exists in active accounts
    const exists = await emailExists(supabase, normalizedEmail);
    if (exists) {
      return NextResponse.json(
        { error: "An active account already exists with this email" },
        { status: 409 }
      );
    }

    // Check if pending invitation already exists for this email + role
    const pending = await pendingInvitationExists(supabase, normalizedEmail, role_id);
    if (pending) {
      return NextResponse.json(
        { error: "A pending invitation already exists for this email and role" },
        { status: 409 }
      );
    }

    // Resolve the current super-admin profile to record as inviter
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Unable to identify current user" },
        { status: 500 }
      );
    }

    // Create invitation using existing service
    const result = await createInvitation(
      supabase,
      normalizedEmail,
      role_id,
      14 // 14 days expiration
    );

    return NextResponse.json(
      {
        message: "Invitation sent successfully",
        invitationId: result.id,
        email: normalizedEmail,
        roleId: role_id,
        expiresAt: result.expiresAt,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[POST /api/admin/staff/invitations]", error);

    // Handle duplicate/unique constraint violations
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "An invitation for this email and role already exists" },
        { status: 409 }
      );
    }

    if (error.message?.includes("Failed to create invitation")) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to send invitation" },
      { status: 500 }
    );
  }
});
