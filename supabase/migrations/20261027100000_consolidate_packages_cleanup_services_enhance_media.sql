-- ============================================================
-- Migration: Consolidate packages, clean services table, enhance media_assets
-- ============================================================

-- PART 1: Consolidate pricing_packages into service_charges architecture
-- Move standalone pricing_packages into services + service_charges structure
-- ============================================================

-- Create a service for each pricing_package (as pkg type services)
INSERT INTO public.services (
  page_id,
  category_id,
  service_card_type_id,
  name,
  description,
  slug,
  is_active,
  display_order
)
SELECT 
  pp.page_id,
  (SELECT id FROM public.service_categories sc WHERE sc.page_id = pp.page_id LIMIT 1),
  (SELECT id FROM public.service_card_types WHERE slug = 'pkg'),
  pp.package_name,
  pp.description,
  lower(regexp_replace(pp.package_name, '[^a-zA-Z0-9]+', '-', 'g')),
  pp.is_active,
  pp.display_order
FROM public.pricing_packages pp
WHERE NOT EXISTS (
  SELECT 1 FROM public.services s 
  WHERE s.name = pp.package_name AND s.page_id = pp.page_id
);

-- Create service_charges from pricing_packages
INSERT INTO public.service_charges (
  service_id,
  name,
  description,
  price,
  unit,
  status,
  is_active,
  sort_order,
  page_id,
  service_card_type_id
)
SELECT 
  s.id,
  'Package Price',
  CONCAT(pp.price_period, ' - ', pp.price_currency),
  pp.price_amount,
  pp.price_period,
  'active',
  pp.is_active,
  1,
  s.page_id,
  s.service_card_type_id
FROM public.pricing_packages pp
JOIN public.services s ON s.name = pp.package_name AND s.page_id = pp.page_id
WHERE NOT EXISTS (
  SELECT 1 FROM public.service_charges sc 
  WHERE sc.service_id = s.id AND sc.name = 'Package Price'
);

-- PART 2: Drop pricing_packages table
DROP TABLE IF EXISTS public.pricing_packages CASCADE;

-- PART 3: Clean up services table - remove redundant columns
ALTER TABLE public.services 
  DROP COLUMN IF EXISTS type,
  DROP COLUMN IF EXISTS card_type,
  DROP COLUMN IF EXISTS image_url;

-- PART 4: Enhance media_assets table with rich metadata
ALTER TABLE public.media_assets 
  ADD COLUMN IF NOT EXISTS file_name text,
  ADD COLUMN IF NOT EXISTS alt_text text,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS page_id text REFERENCES public.website_pages(slug) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS display_order integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb;

-- Backfill from gallery table
UPDATE public.media_assets ma
SET 
  title = g.title,
  description = g.description,
  category = g.category,
  page_id = g.page_id,
  is_featured = g.is_featured,
  display_order = g.display_order,
  alt_text = g.alt_text
FROM public.gallery g
WHERE ma.id = g.media_id AND ma.title IS NULL;

-- Extract file_name from public_url
UPDATE public.media_assets
SET file_name = regexp_replace(
  regexp_replace(public_url, '^.*/([^/]+)$', '\1'), 
  '\?.*$', ''
)
WHERE file_name IS NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_media_assets_page_id ON public.media_assets(page_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_category ON public.media_assets(category);
CREATE INDEX IF NOT EXISTS idx_media_assets_is_featured ON public.media_assets(is_featured);

-- PART 5: Drop gallery table
DROP TABLE IF EXISTS public.gallery CASCADE;

-- PART 6: Add comments
COMMENT ON TABLE public.services IS 
  'Unified services table - use service_card_type_id instead of type/card_type columns';

COMMENT ON COLUMN public.media_assets.page_id IS 
  'FK to website_pages.slug - scope media to specific pages';

COMMENT ON COLUMN public.media_assets.category IS 
  'Media category for grouping (e.g., lounge, dining, events)';

COMMENT ON COLUMN public.media_assets.metadata IS 
  'Flexible JSON storage for additional media properties';
