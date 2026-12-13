import { NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/auth/server";
import { internalError } from "@/lib/validation/admin";
import { getSupabaseServer } from "@/lib/supabase/server";

export const GET = withAdminAuth(async (_req, _ctx, auth) => {
  try {
    // Use Supabase query builder against live tables instead of Drizzle raw SQL.
    // Authorization is enforced at the API boundary by withAdminAuth;
    // both `admin` and `super_admin` roles are permitted.
    const today = (() => {
      const now = new Date();
      const utcDate = now.toISOString().split('T')[0];
      // Nairobi is UTC+3 year-round (no DST); if UTC hour >= 21, Nairobi has
      // rolled over to the next calendar day, so use tomorrow's date.
      if (now.getUTCHours() >= 21) {
        const d = new Date(now);
        d.setUTCDate(d.getUTCDate() + 1);
        return d.toISOString().split('T')[0];
      }
      return utcDate;
    })();

    const supabase = await getSupabaseServer();

    const [
      todaysBookingsResult,
      totalCustomersResult,
      activeServicesResult,
      pendingMessagesResult,
      recentBookingsResult,
      activityResult,
      notificationsResult,
    ] = await Promise.all([
      // todays_bookings: COUNT(*) FROM bookings WHERE booking_date = today
      supabase.from("bookings").select("*", { count: "exact", head: true }).eq("booking_date", today),

      // total_customers: COUNT(DISTINCT customer_id) FROM bookings WHERE customer_id IS NOT NULL
      supabase.from("bookings").select("customer_id", { count: "exact", head: true }).eq("customer_id", "not null"),

      // active_services: COUNT(*) FROM services WHERE is_active = true
      supabase.from("services").select("*", { count: "exact", head: true }).eq("is_active", true),

      // pending_messages: COUNT(*) FROM contact_messages WHERE status = 'new'
      supabase.from("contact_messages").select("*", { count: "exact", head: true }).eq("status", "new"),

      // recentBookings: latest 5 bookings with details
      supabase.from("bookings")
        .select(
          "id, booking_number, guest_name, booking_date, start_time, end_time, status, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(5),

      // activity: latest 4 entries from activity_logs
      supabase.from("activity_logs")
        .select("id, profile_id, action, table_name, details, created_at")
        .order("created_at", { ascending: false })
        .limit(4),

      // notifications: latest 5 entries from notifications
      supabase.from("notifications")
        .select("id, profile_id, booking_id, title, message, is_read, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const data = {
      cards: {
        todays_bookings: Number(todaysBookingsResult.count ?? 0),
        total_customers: Number(totalCustomersResult.count ?? 0),
        active_services: Number(activeServicesResult.count ?? 0),
        pending_messages: Number(pendingMessagesResult.count ?? 0),
      },
      recentBookings: recentBookingsResult.data ?? [],
      activity: activityResult.data ?? [],
      notifications: notificationsResult.data ?? [],
    };

    return NextResponse.json({ success: true, data });
  } catch (e) {
    console.error("Dashboard stats error:", e);
    return internalError("Internal server error");
  }
});