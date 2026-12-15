import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { safeDbOperation } from "@/lib/api/db";
import { getRoleName } from "@/lib/team/invitations/validation";
import { z } from "zod";

const RoleUpdateSchema = z.object({
  role_id: z.string().min(1, "Role is required"),
});

export const PATCH = withSuperAdminAuth(async (req, { params }) => {
  try {
    const { id } = await params;
    const body = await req.json();
    const validated = RoleUpdateSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed: " + validated.error.issues[0]?.message || "Invalid data" },
        { status: 400 }
      );
    }

    const newRoleId = validated.data.role_id;

    const supabase = await getSupabaseServer();

    // First, validate the target profile exists and get current role
    const { data: targetProfile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role_id, is_active")
      .eq("id", id)
      .single();

    if (profileError || !targetProfile) {
      return NextResponse.json(
        { error: "Staff member not found" },
        { status: 404 }
      );
    }

    // Get current role name (roles join not selected here, so always null at runtime)
    const currentRoleName = (targetProfile as any).roles?.name ?? null;

    // Validate the new role ID exists in database
    const newRoleName = await getRoleName({} as any, newRoleId);
    if (!newRoleName) {
      return NextResponse.json(
        { error: "Invalid role ID" },
        { status: 400 }
      );
    }

    // Protect against last super-admin demotion
    // Get the super_admin role ID
    const { data: superAdminRole, error: roleConfigError } = await supabase
      .from("roles")
      .select("id")
      .eq("name", "super_admin")
      .single();

    if (roleConfigError || !superAdminRole) {
      return NextResponse.json(
        { error: "Role configuration error" },
        { status: 500 }
      );
    }

    // Check if we're about to demote the last super-admin
    const isTargetSuperAdmin = targetProfile.role_id === superAdminRole.id;
    const isNewRoleSuperAdmin = newRoleId === superAdminRole.id;

    if (isTargetSuperAdmin && !isNewRoleSuperAdmin) {
      // Count how many profiles have super_admin role
      const { count, error: countError } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role_id", superAdminRole.id);

      if (countError) {
        return NextResponse.json(
          { error: "Failed to count super-admins" },
          { status: 500 }
        );
      }

      // If this is the only super-admin and we're demoting them, reject
      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          { error: "Cannot demote the last active super-admin" },
          { status: 403 }
        );
      }
    }

    // Update the profile's role
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ role_id: newRoleId })
      .eq("id", id);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to update role: " + updateError.message },
        { status: 500 }
      );
    }

    // Record the role change in audit log
    await supabase.from("activity_logs").insert({
      action: "role_updated",
      profile_id: id,
      table_name: "profiles",
      record_id: id,
      details: JSON.stringify({
        old_role: currentRoleName,
        new_role: newRoleName,
        target_id: id,
      }),
      ip_address: req.headers.get("x-forwarded-for") || undefined,
    });

    return NextResponse.json({
      message: "Role updated successfully",
      targetId: id,
      oldRole: currentRoleName,
      newRole: newRoleName,
    });
  } catch (error: any) {
    console.error("[PATCH /api/admin/staff/[id]/role]", error);
    return NextResponse.json(
      { error: "Failed to update role: " + error.message },
      { status: 500 }
    );
  }
});