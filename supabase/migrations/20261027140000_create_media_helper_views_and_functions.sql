-- ============================================================
-- Migration: Create media helper views and functions
-- ============================================================

-- PART 1: Create view for media with display IDs and usage
CREATE OR REPLACE VIEW public.media_assets_view AS
SELECT 
  ma.id,
  ma.display_id,
  ma.media_type,
  ma.file_name,
  ma.alt_text,
  ma.public_url,
  ma.mime_type,
  ma.file_size,
  CONCAT('Image #', ma.display_id) as display_label,
  -- Count usage across all tables
  (
    SELECT COUNT(*) FROM (
      SELECT media_id FROM public.gallery WHERE media_id = ma.id
      UNION ALL SELECT media_id FROM public.hero_slides WHERE media_id = ma.id
      UNION ALL SELECT media_id FROM public.testimonials WHERE media_id = ma.id
      UNION ALL SELECT media_id FROM public.services WHERE media_id = ma.id
      UNION ALL SELECT media_id FROM public.menu_items WHERE media_id = ma.id
      UNION ALL SELECT media_id FROM public.promotions WHERE media_id = ma.id
      UNION ALL SELECT og_image_media_id FROM public.page_seo WHERE og_image_media_id = ma.id
      UNION ALL SELECT media_id FROM public.page_features WHERE media_id = ma.id
      UNION ALL SELECT primary_logo_media_id FROM public.branding WHERE primary_logo_media_id = ma.id
      UNION ALL SELECT secondary_logo_media_id FROM public.branding WHERE secondary_logo_media_id = ma.id
      UNION ALL SELECT favicon_media_id FROM public.branding WHERE favicon_media_id = ma.id
    ) usage
  ) as usage_count,
  ma.created_at,
  ma.updated_at
FROM public.media_assets ma
ORDER BY ma.display_id DESC;

COMMENT ON VIEW public.media_assets_view IS 
  'Media with display IDs, labels, and usage count';

-- PART 2: Function to get media by display ID
CREATE OR REPLACE FUNCTION public.get_media_by_display_id(p_display_id integer)
RETURNS TABLE (
  id uuid,
  display_id integer,
  media_type text,
  file_name text,
  public_url text,
  alt_text text
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ma.id,
    ma.display_id,
    ma.media_type::text,
    ma.file_name,
    ma.public_url,
    ma.alt_text
  FROM public.media_assets ma
  WHERE ma.display_id = p_display_id;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION public.get_media_by_display_id(integer) IS 
  'Get media by display ID (e.g., 1001)';

-- PART 3: Function to get media usage details
CREATE OR REPLACE FUNCTION public.get_media_usage(p_media_id uuid)
RETURNS jsonb AS $$
DECLARE
  usage_data jsonb;
BEGIN
  SELECT jsonb_build_object(
    'gallery', (SELECT COUNT(*) FROM public.gallery WHERE media_id = p_media_id),
    'hero', (SELECT COUNT(*) FROM public.hero_slides WHERE media_id = p_media_id),
    'testimonials', (SELECT COUNT(*) FROM public.testimonials WHERE media_id = p_media_id),
    'services', (SELECT COUNT(*) FROM public.services WHERE media_id = p_media_id),
    'menu', (SELECT COUNT(*) FROM public.menu_items WHERE media_id = p_media_id),
    'promotions', (SELECT COUNT(*) FROM public.promotions WHERE media_id = p_media_id),
    'seo', (SELECT COUNT(*) FROM public.page_seo WHERE og_image_media_id = p_media_id),
    'features', (SELECT COUNT(*) FROM public.page_features WHERE media_id = p_media_id),
    'branding', (
      SELECT COUNT(*) FROM public.branding 
      WHERE primary_logo_media_id = p_media_id 
         OR secondary_logo_media_id = p_media_id 
         OR favicon_media_id = p_media_id
    )
  ) INTO usage_data;
  
  RETURN usage_data;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION public.get_media_usage(uuid) IS 
  'Get detailed usage breakdown for a media asset';
