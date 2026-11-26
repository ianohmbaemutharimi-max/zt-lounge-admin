-- ============================================================
-- Migration: Create branding helper views and functions
-- ============================================================

-- PART 1: Create view for branding assets with type info
CREATE OR REPLACE VIEW public.branding_assets_view AS
SELECT 
  ba.id,
  ba.branding_id,
  b.brand_name,
  ba.asset_type_id,
  bat.name as asset_type_name,
  bat.slug as asset_type_slug,
  bat.category as asset_category,
  ba.media_id,
  ma.display_id,
  ma.file_name,
  ma.public_url,
  CONCAT('Image #', ma.display_id) as media_label,
  ba.name,
  ba.description,
  ba.version,
  ba.recommended_width,
  ba.recommended_height,
  ba.file_formats,
  ba.usage_notes,
  ba.is_active,
  ba.is_approved,
  ba.created_at,
  ba.updated_at
FROM public.branding_assets ba
JOIN public.branding b ON ba.branding_id = b.id
JOIN public.branding_asset_types bat ON ba.asset_type_id = bat.id
LEFT JOIN public.media_assets ma ON ba.media_id = ma.id
ORDER BY bat.category, bat.display_order;

COMMENT ON VIEW public.branding_assets_view IS 
  'Complete branding assets with type info and media details';

-- PART 2: Function to get branding assets by category
CREATE OR REPLACE FUNCTION public.get_branding_assets_by_category(
  p_category text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  asset_type_name text,
  asset_type_slug text,
  media_id uuid,
  display_id integer,
  file_name text,
  public_url text,
  is_active boolean
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    bav.id,
    bav.asset_type_name,
    bav.asset_type_slug,
    bav.media_id,
    bav.display_id,
    bav.file_name,
    bav.public_url,
    bav.is_active
  FROM public.branding_assets_view bav
  WHERE p_category IS NULL OR bav.asset_category = p_category
  ORDER BY bav.asset_category, bav.asset_type_name;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION public.get_branding_assets_by_category(text) IS 
  'Get branding assets filtered by category (logo, favicon, social, document)';

-- PART 3: Function to get specific branding asset by slug
CREATE OR REPLACE FUNCTION public.get_branding_asset(p_slug text)
RETURNS TABLE (
  id uuid,
  media_id uuid,
  display_id integer,
  public_url text,
  file_name text
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ba.id,
    ba.media_id,
    ma.display_id,
    ma.public_url,
    ma.file_name
  FROM public.branding_assets ba
  JOIN public.branding_asset_types bat ON ba.asset_type_id = bat.id
  LEFT JOIN public.media_assets ma ON ba.media_id = ma.id
  WHERE bat.slug = p_slug AND ba.is_active = true
  LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION public.get_branding_asset(text) IS 
  'Get specific branding asset by slug (e.g., logo-white, favicon-32)';
