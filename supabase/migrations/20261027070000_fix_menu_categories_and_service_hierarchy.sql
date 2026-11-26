-- ============================================================
-- Migration: Fix menu categories page reference and establish
-- proper service hierarchy: page → category → card_type → service
-- ============================================================

-- PART 1: Fix menu_categories to point to restaurant-menu page
-- ============================================================
UPDATE public.menu_categories 
SET page_id = 'restaurant-menu' 
WHERE page_id = 'restaurant';

-- PART 2: Create service_card_types lookup table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.service_card_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Insert the 3 service card types based on existing services.type values
INSERT INTO public.service_card_types (name, slug, description, display_order) VALUES
  ('Navigation Card', 'nav', 'Service cards for global navigation and discovery', 1),
  ('Information Card', 'info', 'Page-scoped informational service cards', 2),
  ('Package Card', 'pkg', 'Pricing and package display cards', 3)
ON CONFLICT (slug) DO NOTHING;

-- PART 3: Add service_card_type_id to services table
-- ============================================================
ALTER TABLE public.services 
  ADD COLUMN IF NOT EXISTS service_card_type_id uuid 
  REFERENCES public.service_card_types(id) ON DELETE SET NULL;

-- Backfill service_card_type_id based on existing type column
UPDATE public.services s
SET service_card_type_id = sct.id
FROM public.service_card_types sct
WHERE s.type = sct.slug;

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_services_card_type_id 
  ON public.services(service_card_type_id);

-- PART 4: Add comments for documentation
-- ============================================================
COMMENT ON TABLE public.service_card_types IS 
  'Lookup table for 3 types of service cards: navigation, information, package';

COMMENT ON COLUMN public.services.service_card_type_id IS 
  'FK to service_card_types - defines card presentation type (nav/info/pkg)';

COMMENT ON COLUMN public.services.page_id IS 
  'FK to website_pages.slug - page scope for this service';

COMMENT ON COLUMN public.services.category_id IS 
  'FK to service_categories.id - groups related services together';

-- PART 5: Verification queries (commented)
-- ============================================================
-- Check hierarchy: page → category → card_type → service
-- SELECT 
--   wp.name as page,
--   sc.name as category,
--   sct.name as card_type,
--   s.name as service
-- FROM public.services s
-- LEFT JOIN public.website_pages wp ON s.page_id = wp.slug
-- LEFT JOIN public.service_categories sc ON s.category_id = sc.id
-- LEFT JOIN public.service_card_types sct ON s.service_card_type_id = sct.id
-- ORDER BY wp.name, sc.name, sct.display_order, s.name
-- LIMIT 20;

-- Verify menu_categories now point to restaurant-menu
-- SELECT name, page_id FROM public.menu_categories;

-- Check services have card_type_id populated
-- SELECT 
--   sct.name as card_type,
--   COUNT(*) as service_count
-- FROM public.services s
-- JOIN public.service_card_types sct ON s.service_card_type_id = sct.id
-- GROUP BY sct.name, sct.display_order
-- ORDER BY sct.display_order;
