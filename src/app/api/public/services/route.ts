import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/public/services
 * Public, unauthenticated endpoint that serves active services
 * for display on the public website.
 *
 * Query params:
 * - limit: number of services to return (default: 6)
 * - featured: true to only return featured services
 * - type: filter by service type (service|experience|feature)
 * - page_id: filter services owned by specific website page
 * - category_id: filter services in specific category
 * - card_type: filter by card type (navigation|information|package)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "6");
    const featuredOnly = searchParams.get("featured") === "true";
    const type = searchParams.get("type");
    const pageId = searchParams.get("page_id");    // ← NEW: Filter by page scope
    const categoryId = searchParams.get("category_id"); // ← NEW: Filter by category
    const cardType = searchParams.get("card_type"); // ← NEW: Filter by card type

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    let query = supabase
      .from("services")
      .select(
        "id, name, slug, description, price, media_id, alt_text, type, featured, display_order, href, page_id, category_id, card_type"
      )
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("display_order", { ascending: true })
      .limit(limit);

    if (featuredOnly) {
      query = query.eq("featured", true);
    }

    if (type) {
      query = query.eq("type", type);
    }

    if (pageId) {
      query = query.eq("page_id", pageId); // ← NEW: Page scoping filter
    }

    if (categoryId) {
      query = query.eq("category_id", categoryId); // ← NEW: Category filtering
    }

    if (cardType) {
      query = query.eq("card_type", cardType); // ← NEW: Card type filtering
    }

    const { data, error } = await query;

    if (error) {
      console.error("[services:public] query error:", error.message);
      return NextResponse.json({ data: [] });
    }

    // Map to camelCase public contract
    const services = (data || []).map((row: any) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description || "",
      price: row.price ? parseFloat(row.price) : 0,
      mediaId: row.media_id,
      imageUrl: row.media_id
        ? `https://${process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF || 'jczwilrysvnhcjzjztbi'}.supabase.co/storage/v1/object/public/media/${row.media_id}`
        : "",
      altText: row.alt_text || "",
      type: row.type || "service",
      featured: row.featured || false,
      displayOrder: row.display_order || 0,
      // Scoping fields for client-side use
      pageId: row.page_id,
      categoryId: row.category_id,
      cardType: row.card_type,
      href: row.href,
    }));

    return NextResponse.json({ data: services });
  } catch (error) {
    console.error("[services:public] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
