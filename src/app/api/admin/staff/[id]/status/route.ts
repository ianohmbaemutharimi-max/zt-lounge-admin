import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { safeDbOperation } from "@/lib/api/db";
import { z } from "zod";

const StatusUpdateSchema = z.object({
  is_active: z.boolean({ message: "is_active must be a boolean" }),
});

export const PATCH = withSuperAdminAuth(async (req, { params }) => {
  try {
    const { id } = await params;
    const body = await req.json();
    const validated = StatusUpdateSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed: " + validated.error.issues[0]?.message || "Invalid data" },
        { status: 400 }
      );
    }

    const isActive = validated.data.is_active;

    const supabase = await getSupabaseServer();

    // Validate the target profile exists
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

    // Protect against last super-admin suspension
    // Get the super_admin role ID
    const { data: superAdminRole, error: roleError } = await supabase
      .from("roles")
      .select("id")
      .eq("name", "super_admin")
      .single();

    if (roleError || !superAdminRole) {
      return NextResponse.json(
        { error: "Role configuration error" },
        { status: 500 }
      );
    }

    // Check if we're about to deactivate the last super-admin
    const isTargetSuperAdmin = targetProfile.role_id === superAdminRole.id;
    const currentlyActive = targetProfile.is_active;

    if (isTargetSuperAdmin && !isActive && currentlyActive) {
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

      // If this is the only super-admin and we're deactivating them, reject
      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          { error: "Cannot deactivate the last active super-admin" },
          { status: 403 }
        );
      }
    }

    // Update the profile's is_active status
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ is_active: isActive })
      .eq("id", id);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to update status: " + updateError.message },
        { status: 500 }
      );
    }

    // Record the status change in audit log
    await supabase.from("activity_logs").insert({
      action: isActive ? "staff_activated" : "staff_suspended",
      profile_id: id,
      table_name: "profiles",
      record_id: id,
      details: JSON.stringify({
        target_id: id,
        new_status: isActive ? "active" : "suspended",
      }),
      ip_address: req.headers.get("x-forwarded-for") || undefined,
    });

    return NextResponse.json({
      message: isActive ? "Staff member activated successfully" : "Staff member suspended successfully",
      targetId: id,
      isActive: isActive,
    });
  } catch (error: any) {
    console.error("[PATCH /api/admin/staff/[id]/status]", error);
    return NextResponse.json(
      { error: "Failed to update status: " + error.message },
      { status: 500 }
    );
  }
});