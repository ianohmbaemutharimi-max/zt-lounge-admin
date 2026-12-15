import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { ADMIN_RESOURCES } from "@/lib/validation/admin";

const RESOURCE = "activity-logs";

export const GET = withSuperAdminAuth(async (req: NextRequest) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json(
        { error: "Resource not configured" },
        { status: 403 }
      );
    }

    const supabase = await getSupabaseServer();

    // Build query with filtering
    let query = supabase
      .from("activity_logs")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    // Filter by action
    const action = req.nextUrl.searchParams.get("action");
    if (action) {
      query = query.eq("action", action);
    }

    // Filter by table name
    const tableName = req.nextUrl.searchParams.get("table_name");
    if (tableName) {
      query = query.eq("table_name", tableName);
    }

    // Filter by profile (user)
    const profileId = req.nextUrl.searchParams.get("profile_id");
    if (profileId) {
      query = query.eq("profile_id", profileId);
    }

    // Filter by date range (created_at)
    const startDate = req.nextUrl.searchParams.get("start_date");
    const endDate = req.nextUrl.searchParams.get("end_date");
    if (startDate) {
      query = query.gte("created_at", startDate);
    }
    if (endDate) {
      query = query.lte("created_at", endDate);
    }

    // Pagination
    const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
    const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "50", 10);
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      console.error("[ActivityLogs API] Error fetching logs:", error);
      return NextResponse.json(
        { error: "Failed to fetch activity logs" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      data: data ?? [],
      meta: {
        page,
        limit,
        totalCount: count ?? 0,
        totalPages: count ? Math.ceil(count / limit) : 0,
      },
    });
  } catch (error: any) {
    console.error("[ActivityLogs API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

/**
 * OPTIONS handler for CORS support
 */
export const OPTIONS = async () => {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
      "Access-Control-Expose-Headers": "X-Total-Count, X-Page, X-Total-Pages",
    },
  });
};