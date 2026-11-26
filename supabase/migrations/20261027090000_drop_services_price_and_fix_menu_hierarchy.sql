-- ============================================================
-- Migration: Drop services.price column and fix menu hierarchy
-- ============================================================

-- PART 1: Drop price column from services table
-- Price should only live in service_charges for pkg cards
-- ============================================================

-- Check dependencies first (commented for safety)
-- SELECT 
--   tc.table_name,
--   tc.constraint_name,
--   kcu.column_name
-- FROM information_schema.table_constraints AS tc
-- JOIN information_schema.key_column_usage AS kcu
--   ON tc.constraint_name = kcu.constraint_name
-- WHERE tc.constraint_type = 'FOREIGN KEY'
--   AND ccu.column_name = 'price'
--   AND ccu.table_name = 'services';

-- Drop the price column (no foreign key dependencies found)
ALTER TABLE public.services 
  DROP COLUMN IF EXISTS price;

-- PART 2: Add media_id to menu_categories table
-- For consistency with menu_items which already has media_id
-- ============================================================

ALTER TABLE public.menu_categories 
  ADD COLUMN IF NOT EXISTS media_id uuid 
  REFERENCES public.media_assets(id) ON DELETE SET NULL;

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_menu_categories_media_id 
  ON public.menu_categories(media_id);

-- PART 3: Fix menu_items page_id to match their category
-- menu_items should inherit page_id from menu_categories
-- ============================================================

-- Update all menu_items to inherit page_id from their category
UPDATE public.menu_items mi
SET page_id = mc.page_id
FROM public.menu_categories mc
WHERE mi.category_id = mc.id
  AND mi.page_id != mc.page_id;

-- PART 4: Add trigger to auto-sync menu_items page_id from category
-- ============================================================

CREATE OR REPLACE FUNCTION public.sync_menu_items_page_id()
RETURNS TRIGGER AS $$
BEGIN
  -- Auto-populate page_id from parent category
  SELECT mc.page_id
  INTO NEW.page_id
  FROM public.menu_categories mc
  WHERE mc.id = NEW.category_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_menu_items_page_id ON public.menu_items;

CREATE TRIGGER trg_sync_menu_items_page_id
  BEFORE INSERT OR UPDATE OF category_id
  ON public.menu_items
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_menu_items_page_id();

-- PART 5: Add comments for documentation
-- ============================================================

COMMENT ON COLUMN public.menu_categories.media_id IS 
  'FK to media_assets.id - optional category image/icon';

COMMENT ON TABLE public.services IS 
  'Services table - pricing moved to service_charges for package cards';

-- PART 6: Verification queries (commented)
-- ============================================================

-- Verify services table no longer has price column
-- SELECT column_name 
-- FROM information_schema.columns
-- WHERE table_schema = 'public' 
--   AND table_name = 'services'
--   AND column_name = 'price';

-- Verify menu hierarchy (all should match now)
-- SELECT 
--   mi.name as item_name,
--   mi.page_id as item_page,
--   mc.name as category_name,
--   mc.page_id as category_page,
--   CASE WHEN mi.page_id = mc.page_id THEN '✅' ELSE '⚠️' END as status
-- FROM public.menu_items mi
-- JOIN public.menu_categories mc ON mi.category_id = mc.id
-- ORDER BY mc.name, mi.name;

-- Show menu structure with media
-- SELECT 
--   wp.name as page,
--   mc.name as category,
--   mc.media_id as category_media_id,
--   mi.name as menu_item,
--   mi.media_id as item_media_id
-- FROM public.menu_items mi
-- JOIN public.menu_categories mc ON mi.category_id = mc.id
-- LEFT JOIN public.website_pages wp ON mc.page_id = wp.slug
-- ORDER BY wp.name, mc.name, mi.name;
