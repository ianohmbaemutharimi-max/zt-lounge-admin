import { withAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const GET = withAdminAuth(async (req, _context, auth) => {
  const supabase = await getSupabaseServer();

  // Query all asset types with their assignments
  const { data, error } = await supabase.rpc("get_branding_assets_all");

  if (error) {
    // If RPC doesn't exist, fall back to manual join
    const { data: assets, error: joinError } = await supabase
      .from("branding_asset_types")
      .select(`
        id,
        name,
        slug,
        category,
        display_order,
        branding_assets (
          id,
          branding_id,
          media_id,
          is_active
        )
      `)
      .eq("is_active", true)
      .order("category")
      .order("display_order");

    if (joinError) {
      return NextResponse.json({ error: joinError.message }, { status: 500 });
    }

    // Transform the data to flat structure
    const transformed = assets?.map((type: any) => ({
      assignment_id: type.branding_assets?.[0]?.id || null,
      branding_id: type.branding_assets?.[0]?.branding_id || null,
      asset_type_id: type.id,
      slug: type.slug,
      asset_type_name: type.name,
      category: type.category,
      display_order: type.display_order,
      media_id: type.branding_assets?.[0]?.media_id || null,
      is_active: type.branding_assets?.[0]?.is_active || null,
    }));

    return NextResponse.json({ data: transformed });
  }

  return NextResponse.json({ data });
});
