import { NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/auth/server";
import { Repository } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** Mark a single notification as read */
export const PUT = withAdminAuth(async (req: NextRequest, _ctx: any, auth) => {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Notification ID is required" }, { status: 400 });
    }

    const repo = new Repository(auth.supabase as any);

    // Verify ownership before updating
    const existing = await repo.findById("notifications", String(id));
    if (!existing) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    // Verify the notification belongs to the authenticated admin
    if (existing.profile_id !== auth.profile.id) {
      return NextResponse.json({ error: "Access denied: notification does not belong to you" }, { status: 403 });
    }

    // Update is_read to true
    const updated = await repo.update("notifications", String(id), { is_read: true });

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("[notifications] mark-read error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
});

/** Mark a single notification as unread */
export const PATCH = withAdminAuth(async (req: NextRequest, _ctx: any, auth) => {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Notification ID is required" }, { status: 400 });
    }

    const repo = new Repository(auth.supabase as any);

    // Verify ownership before updating
    const existing = await repo.findById("notifications", String(id));
    if (!existing) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    // Verify the notification belongs to the authenticated admin
    if (existing.profile_id !== auth.profile.id) {
      return NextResponse.json({ error: "Access denied: notification does not belong to you" }, { status: 403 });
    }

    // Update is_read to false
    const updated = await repo.update("notifications", String(id), { is_read: false });

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("[notifications] mark-unread error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
});

/** Mark all notifications as read for the current admin */
export const POST = withAdminAuth(async (req: NextRequest, _ctx: any, auth) => {
  try {
    const repo = new Repository(auth.supabase as any);

    // Update all notifications for the authenticated admin to is_read = true
    const { error } = await auth.supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("profile_id", auth.profile.id);

    if (error) {
      console.error("[notifications] mark-all-read error:", error);
      return NextResponse.json({ error: "Failed to mark all notifications as read" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: { count: 0 }, // Placeholder - actual count would need a separate query
    });
  } catch (error) {
    console.error("[notifications] mark-all-read error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
});

/** Get unread notification count for the current admin */
export const GET_UNREAD_COUNT = withAdminAuth(async (req: NextRequest, _ctx: any, auth) => {
  try {
    const { data, error } = await auth.supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("profile_id", auth.profile.id)
      .eq("is_read", false);

    if (error) {
      console.error("[notifications] unread count error:", error);
      return NextResponse.json({ error: "Failed to get unread count" }, { status: 500 });
    }

    const unreadCount = data ? data.length : 0;

    return NextResponse.json({
      success: true,
      data: { unreadCount },
    });
  } catch (error) {
    console.error("[notifications] unread count error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
});