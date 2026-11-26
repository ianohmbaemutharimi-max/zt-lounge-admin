-- ============================================================
-- Migration: Fix service hierarchy mismatches and enhance service_charges
-- ============================================================

-- PART 1: Fix service.page_id to match their category.page_id
-- Services should inherit page_id from their category for proper hierarchy
-- ============================================================

-- Update all services to inherit page_id from their category
UPDATE public.services s
SET page_id = sc.page_id
FROM public.service_categories sc
WHERE s.category_id = sc.id
  AND s.page_id != sc.page_id;

-- PART 2: Add service architecture to service_charges table
-- This allows service_charges to be scoped properly for pkg cards
-- ============================================================

-- Add page_id to service_charges
ALTER TABLE public.service_charges 
  ADD COLUMN IF NOT EXISTS page_id text 
  REFERENCES public.website_pages(slug) ON DELETE SET NULL;

-- Add service_card_type_id to service_charges  
ALTER TABLE public.service_charges 
  ADD COLUMN IF NOT EXISTS service_card_type_id uuid 
  REFERENCES public.service_card_types(id) ON DELETE SET NULL;

-- Backfill page_id and service_card_type_id from parent services
UPDATE public.service_charges sc
SET 
  page_id = s.page_id,
  service_card_type_id = s.service_card_type_id
FROM public.services s
WHERE sc.service_id = s.id;

-- Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_service_charges_page_id 
  ON public.service_charges(page_id);
  
CREATE INDEX IF NOT EXISTS idx_service_charges_card_type_id 
  ON public.service_charges(service_card_type_id);

-- PART 3: Add comments for documentation
-- ============================================================

COMMENT ON COLUMN public.service_charges.page_id IS 
  'FK to website_pages.slug - inherited from parent service for scoping';

COMMENT ON COLUMN public.service_charges.service_card_type_id IS 
  'FK to service_card_types.id - inherited from parent service (typically pkg)';

-- PART 4: Create trigger to auto-populate service_charges hierarchy
-- This ensures new service_charges inherit parent service properties
-- ============================================================

CREATE OR REPLACE FUNCTION public.sync_service_charges_hierarchy()
RETURNS TRIGGER AS $$
BEGIN
  -- Auto-populate page_id and service_card_type_id from parent service
  SELECT s.page_id, s.service_card_type_id
  INTO NEW.page_id, NEW.service_card_type_id
  FROM public.services s
  WHERE s.id = NEW.service_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_service_charges_hierarchy ON public.service_charges;

CREATE TRIGGER trg_sync_service_charges_hierarchy
  BEFORE INSERT OR UPDATE OF service_id
  ON public.service_charges
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_service_charges_hierarchy();

-- PART 5: Verification queries (commented)
-- ============================================================

-- Verify services now match their category page_id
-- SELECT 
--   COUNT(*) as total_services,
--   COUNT(CASE WHEN s.page_id = sc.page_id THEN 1 END) as matching,
--   COUNT(CASE WHEN s.page_id != sc.page_id THEN 1 END) as mismatched
-- FROM public.services s
-- LEFT JOIN public.service_categories sc ON s.category_id = sc.id;

-- Verify service_charges have proper hierarchy
-- SELECT 
--   sc.name as charge_name,
--   s.name as service_name,
--   sct.name as card_type,
--   wp.name as page
-- FROM public.service_charges sc
-- JOIN public.services s ON sc.service_id = s.id
-- LEFT JOIN public.service_card_types sct ON sc.service_card_type_id = sct.id
-- LEFT JOIN public.website_pages wp ON sc.page_id = wp.slug
-- LIMIT 10;

-- Show package services hierarchy (should all match now)
-- SELECT 
--   s.name as service,
--   s.page_id as service_page,
--   sc.name as category,
--   sc.page_id as category_page,
--   sct.slug as card_type,
--   CASE WHEN s.page_id = sc.page_id THEN '✅' ELSE '⚠️' END as status
-- FROM public.services s
-- LEFT JOIN public.service_categories sc ON s.category_id = sc.id
-- LEFT JOIN public.service_card_types sct ON s.service_card_type_id = sct.id
-- WHERE sct.slug = 'pkg'
-- ORDER BY s.name;
