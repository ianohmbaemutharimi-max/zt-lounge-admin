-- ============================================================
-- Migration: Add page_id back to media_assets for page ownership
-- ============================================================

-- PART 1: Add page_id to media_assets
ALTER TABLE public.media_assets 
  ADD COLUMN IF NOT EXISTS page_id text REFERENCES public.website_pages(slug) ON DELETE SET NULL;

-- Create index
CREATE INDEX IF NOT EXISTS idx_media_assets_page_id ON public.media_assets(page_id);

-- PART 2: Backfill page_id from usage in subsystem tables
-- Hero images
UPDATE public.media_assets ma
SET page_id = hs.page_id
FROM public.hero_slides hs
WHERE ma.id = hs.media_id AND ma.page_id IS NULL;

-- Gallery images
UPDATE public.media_assets ma
SET page_id = g.page_id
FROM public.gallery g
WHERE ma.id = g.media_id AND ma.page_id IS NULL;

-- Testimonial images
UPDATE public.media_assets ma
SET page_id = t.page_id
FROM public.testimonials t
WHERE ma.id = t.media_id AND ma.page_id IS NULL;

-- Service images
UPDATE public.media_assets ma
SET page_id = s.page_id
FROM public.services s
WHERE ma.id = s.media_id AND ma.page_id IS NULL;

-- Menu images (all belong to restaurant-menu page)
UPDATE public.media_assets ma
SET page_id = 'restaurant-menu'
FROM public.menu_items mi
WHERE ma.id = mi.media_id AND ma.page_id IS NULL;

-- Promotion images
UPDATE public.media_assets ma
SET page_id = p.page_id
FROM public.promotions p
WHERE ma.id = p.media_id AND ma.page_id IS NULL;

-- SEO images (page_seo uses page_key)
UPDATE public.media_assets ma
SET page_id = ps.page_key
FROM public.page_seo ps
WHERE ma.id = ps.og_image_media_id AND ma.page_id IS NULL;

-- Page feature images (page_features uses page_key)
UPDATE public.media_assets ma
SET page_id = pf.page_key
FROM public.page_features pf
WHERE ma.id = pf.media_id AND ma.page_id IS NULL;

-- PART 3: Update media_assets_view to include page_id
DROP VIEW IF EXISTS public.media_assets_view CASCADE;

CREATE OR REPLACE VIEW public.media_assets_view AS
SELECT 
  ma.id,
  ma.display_id,
  ma.media_type,
  ma.page_id,
  wp.name as page_name,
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
LEFT JOIN public.website_pages wp ON ma.page_id = wp.slug
ORDER BY ma.display_id DESC;

-- PART 4: Add comments
COMMENT ON COLUMN public.media_assets.page_id IS 
  'FK to website_pages.slug - indicates which page owns/uses this media asset. NULL for global/shared assets (branding, general icons).';

COMMENT ON VIEW public.media_assets_view IS 
  'Media with display IDs, page ownership, and usage count';

-- PART 5: Create function to get media by page and type
CREATE OR REPLACE FUNCTION public.get_page_media(
  p_page_id text,
  p_media_type text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  display_id integer,
  media_type text,
  file_name text,
  public_url text,
  alt_text text,
  usage_count bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    mv.id,
    mv.display_id,
    mv.media_type::text,
    mv.file_name,
    mv.public_url,
    mv.alt_text,
    mv.usage_count
  FROM public.media_assets_view mv
  WHERE mv.page_id = p_page_id
    AND (p_media_type IS NULL OR mv.media_type::text = p_media_type)
  ORDER BY mv.display_id;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION public.get_page_media(text, text) IS 
  'Get all media for a specific page, optionally filtered by media_type';
