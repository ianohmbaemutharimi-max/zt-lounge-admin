-- ============================================================================
-- Migration: Recover menu_categories table and fix menu_items.category_id
--
-- Problem (found on live project jczwilrysvnhcjzjztbi):
--   - menu_categories table did NOT exist
--   - menu_items.category_id was TEXT type with slug values (e.g. "signature-grills")
--   - No created_by / updated_by audit columns on either table
--   - 5 orphaned menu items with text category slugs and no category table
--
-- Solution:
--   1. Create menu_categories table (with audit fields from the start)
--   2. Populate menu_categories from distinct category_id slugs in menu_items
--   3. Convert menu_items.category_id from TEXT to UUID (FK -> menu_categories.id)
--   4. Add created_by / updated_by (UUID FK -> profiles.id) to both tables
--   5. Add indexes + column comments
-- ============================================================================

-- Step 1: Create menu_categories table if missing
CREATE TABLE IF NOT EXISTS public.menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE,
  description text,
  display_order integer DEFAULT 0 NOT NULL,
  page_id text,
  is_active boolean DEFAULT true NOT NULL,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Step 2: Populate categories from menu_items text slugs
INSERT INTO public.menu_categories (name, slug, display_order, is_active)
SELECT DISTINCT initcap(replace(category_id, '-', ' ')), category_id,
  ROW_NUMBER() OVER (ORDER BY category_id), true
FROM public.menu_items WHERE category_id IS NOT NULL
ON CONFLICT (slug) DO NOTHING;

-- Step 3: Convert menu_items.category_id from TEXT to UUID FK
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS category_id_new uuid;
UPDATE public.menu_items mi SET category_id_new = mc.id
FROM public.menu_categories mc WHERE mi.category_id = mc.slug AND mi.category_id IS NOT NULL;
ALTER TABLE public.menu_items DROP COLUMN IF EXISTS category_id;
ALTER TABLE public.menu_items RENAME COLUMN category_id_new TO category_id;

-- Step 4: Add FK constraint menu_items.category_id -> menu_categories.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'fk_menu_items_category_id' AND conrelid = 'public.menu_items'::regclass
  ) THEN
    ALTER TABLE public.menu_items
      ADD CONSTRAINT fk_menu_items_category_id
      FOREIGN KEY (category_id) REFERENCES public.menu_categories(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Step 5: Add audit columns to menu_items
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS created_by uuid;
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS updated_by uuid;

-- Step 6: Add audit FK constraints (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'menu_categories_created_by_fkey' AND conrelid = 'public.menu_categories'::regclass
  ) THEN
    ALTER TABLE public.menu_categories
      ADD CONSTRAINT menu_categories_created_by_fkey
      FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'menu_categories_updated_by_fkey' AND conrelid = 'public.menu_categories'::regclass
  ) THEN
    ALTER TABLE public.menu_categories
      ADD CONSTRAINT menu_categories_updated_by_fkey
      FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'menu_items_created_by_fkey' AND conrelid = 'public.menu_items'::regclass
  ) THEN
    ALTER TABLE public.menu_items
      ADD CONSTRAINT menu_items_created_by_fkey
      FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'menu_items_updated_by_fkey' AND conrelid = 'public.menu_items'::regclass
  ) THEN
    ALTER TABLE public.menu_items
      ADD CONSTRAINT menu_items_updated_by_fkey
      FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Step 7: Indexes
CREATE INDEX IF NOT EXISTS idx_menu_categories_slug ON public.menu_categories(slug);
CREATE INDEX IF NOT EXISTS idx_menu_categories_created_by ON public.menu_categories(created_by);
CREATE INDEX IF NOT EXISTS idx_menu_categories_updated_by ON public.menu_categories(updated_by);
CREATE INDEX IF NOT EXISTS idx_menu_items_category_id ON public.menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_created_by ON public.menu_items(created_by);
CREATE INDEX IF NOT EXISTS idx_menu_items_updated_by ON public.menu_items(updated_by);

-- Step 8: Column comments
COMMENT ON TABLE public.menu_categories IS 'Menu categories recovered: every menu item must belong to a category.';
COMMENT ON COLUMN public.menu_categories.created_by IS 'Profile UUID that created this menu category (audit).';
COMMENT ON COLUMN public.menu_categories.updated_by IS 'Profile UUID that last updated this menu category (audit).';
COMMENT ON COLUMN public.menu_items.category_id IS 'FK to menu_categories.id. Every menu item must belong to a category.';
COMMENT ON COLUMN public.menu_items.created_by IS 'Profile UUID that created this menu item (audit).';
COMMENT ON COLUMN public.menu_items.updated_by IS 'Profile UUID that last updated this menu item (audit).';

-- ============================================================================
-- Rollback (for reference, do not execute)
-- ============================================================================
-- ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_updated_by_fkey;
-- ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_created_by_fkey;
-- ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS fk_menu_items_category_id;
-- ALTER TABLE public.menu_categories DROP CONSTRAINT IF EXISTS menu_categories_updated_by_fkey;
-- ALTER TABLE public.menu_categories DROP CONSTRAINT IF EXISTS menu_categories_created_by_fkey;
-- ALTER TABLE public.menu_items DROP COLUMN IF EXISTS updated_by;
-- ALTER TABLE public.menu_items DROP COLUMN IF EXISTS created_by;
-- ALTER TABLE public.menu_items DROP COLUMN IF EXISTS category_id;
-- ALTER TABLE public.menu_categories DROP COLUMN IF EXISTS updated_by;
-- ALTER TABLE public.menu_categories DROP COLUMN IF EXISTS created_by;
-- DROP TABLE IF EXISTS public.menu_categories;
