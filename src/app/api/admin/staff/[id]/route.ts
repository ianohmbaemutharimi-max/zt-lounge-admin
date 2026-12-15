import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { safeDbOperation } from "@/lib/api/db";

export const DELETE = withSuperAdminAuth(async (req, { params }) => {
  try {
    const { id } = await params;

    const supabase = await getSupabaseServer();

    // Validate the target profile exists
    const { data: targetProfile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role_id, is_active, user_id")
      .eq("id", id)
      .single();

    if (profileError || !targetProfile) {
      return NextResponse.json(
        { error: "Staff member not found" },
        { status: 404 }
      );
    }

    // Protect against last super-admin deletion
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

    // Check if we're about to delete the last super-admin
    const isTargetSuperAdmin = targetProfile.role_id === superAdminRole.id;
    const currentlyActive = targetProfile.is_active;

    if (isTargetSuperAdmin && currentlyActive) {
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

      // If this is the only super-admin and we're deleting them, reject
      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          { error: "Cannot delete the last active super-admin" },
          { status: 403 }
        );
      }
    }

    // Soft deactivation: set is_active to false instead of deleting
    // This preserves historical bookings, audit records, and business records
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ is_active: false })
      .eq("id", id);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to deactivate staff: " + updateError.message },
        { status: 500 }
      );
    }

    // Record the deactivation in audit log
    await supabase.from("activity_logs").insert({
      action: "staff_deactivated",
      profile_id: id,
      table_name: "profiles",
      record_id: id,
      details: JSON.stringify({
        target_id: id,
        target_full_name: targetProfile.full_name,
        reason: "Soft deactivation via API",
      }),
      ip_address: req.headers.get("x-forwarded-for") || undefined,
    });

    return NextResponse.json({
      message: "Staff member deactivated successfully",
      targetId: id,
      isActive: false,
    });
  } catch (error: any) {
    console.error("[DELETE /api/admin/staff/[id]]", error);
    return NextResponse.json(
      { error: "Failed to deactivate staff: " + error.message },
      { status: 500 }
    );
  }
});