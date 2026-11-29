/**
 * Admin Profile Detail API
 * PATCH /api/admin/profiles/[id] - Update is_active / full_name / role_id
 * DELETE /api/admin/profiles/[id] - Soft-delete (is_active = false) a member
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await getServerSession(req);
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { session } = authResult;
    const { id } = await params;
    const body = await req.json();
    const { is_active, full_name, role_id } = body;

    const admin = await getSupabaseAdmin();

    // Only super_admin can change roles
    if (role_id !== undefined && session.user.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only the Super Admin can change roles" },
        { status: 403 }
      );
    }

    // Build the update payload with only provided fields
    const update: Record<string, any> = {};
    if (is_active !== undefined) update.is_active = is_active;
    if (full_name !== undefined) update.full_name = full_name;
    if (role_id !== undefined) update.role_id = role_id;
    update.updated_at = new Date().toISOString();

    const { error } = await admin.from("profiles").update(update).eq("id", id);

    if (error) {
      console.error("[Profile Detail] PATCH error:", error);
      return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
    }

    return NextResponse.json({ message: "Profile updated successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("[Profile Detail] PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await getServerSession(req);
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { session } = authResult;
    const { id } = await params;

    // Only super_admin can remove members
    if (session.user.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only the Super Admin can remove members" },
        { status: 403 }
      );
    }

    const admin = await getSupabaseAdmin();

    // Soft-delete: preserve history (matches team/page.tsx "History is preserved")
    const { error } = await admin
      .from("profiles")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("[Profile Detail] DELETE error:", error);
      return NextResponse.json({ error: "Failed to remove member" }, { status: 500 });
    }

    return NextResponse.json({ message: "Member removed" }, { status: 200 });
  } catch (error: any) {
    console.error("[Profile Detail] DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
