-- ============================================================
-- Migration: Add media types and display IDs to media_assets
-- ============================================================

-- PART 1: Create media_type enum
CREATE TYPE public.media_type AS ENUM (
  'hero',           -- Hero/banner images
  'gallery',        -- Gallery images
  'branding',       -- Logos, favicons, brand assets
  'service',        -- Service card images
  'testimonial',    -- Customer photos
  'promotion',      -- Promotional banners
  'menu',           -- Menu item images
  'seo',            -- Open Graph images
  'feature',        -- Page feature icons/images
  'general'         -- General purpose/uncategorized
);

-- PART 2: Create sequence for display IDs
CREATE SEQUENCE IF NOT EXISTS public.media_display_id_seq START 1001;

-- PART 3: Add columns to media_assets
ALTER TABLE public.media_assets 
  ADD COLUMN IF NOT EXISTS media_type public.media_type DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS display_id integer UNIQUE;

-- Backfill display_id
UPDATE public.media_assets 
SET display_id = nextval('media_display_id_seq')
WHERE display_id IS NULL;

-- Make display_id required
ALTER TABLE public.media_assets 
  ALTER COLUMN display_id SET NOT NULL,
  ALTER COLUMN display_id SET DEFAULT nextval('media_display_id_seq');

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_media_assets_display_id ON public.media_assets(display_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_media_type ON public.media_assets(media_type);

-- PART 4: Infer media_type from usage
UPDATE public.media_assets ma SET media_type = 'gallery'
FROM public.gallery g WHERE ma.id = g.media_id;

UPDATE public.media_assets ma SET media_type = 'hero'
FROM public.hero_slides hs WHERE ma.id = hs.media_id;

UPDATE public.media_assets ma SET media_type = 'testimonial'
FROM public.testimonials t WHERE ma.id = t.media_id;

UPDATE public.media_assets ma SET media_type = 'service'
FROM public.services s WHERE ma.id = s.media_id;

UPDATE public.media_assets ma SET media_type = 'menu'
FROM public.menu_items mi WHERE ma.id = mi.media_id;

UPDATE public.media_assets ma SET media_type = 'promotion'
FROM public.promotions p WHERE ma.id = p.media_id;

UPDATE public.media_assets ma SET media_type = 'seo'
FROM public.page_seo ps WHERE ma.id = ps.og_image_media_id;

UPDATE public.media_assets ma SET media_type = 'feature'
FROM public.page_features pf WHERE ma.id = pf.media_id;

UPDATE public.media_assets ma SET media_type = 'branding'
FROM public.business_settings bs 
WHERE ma.id IN (bs.logo_media_id, bs.favicon_media_id);

-- Add comments
COMMENT ON COLUMN public.media_assets.display_id IS 
  'Human-readable sequential ID (e.g., 1001, 1002)';

COMMENT ON COLUMN public.media_assets.media_type IS 
  'Usage category: hero, gallery, branding, service, etc.';
