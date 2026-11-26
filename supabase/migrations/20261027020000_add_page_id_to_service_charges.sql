-- ============================================================================
-- Migration: Add page_id to service_charges
-- Purpose: Scope service package edits to a website page so every website-
--          scoped edit is tied to a page_id.
-- ============================================================================

-- 1. Add page_id column (idempotent)
ALTER TABLE public.service_charges
  ADD COLUMN IF NOT EXISTS page_id UUID REFERENCES public.website_pages(id) ON DELETE SET NULL;

-- 2. Index for page-scoped lookups
CREATE INDEX IF NOT EXISTS idx_service_charges_page_id
  ON public.service_charges(page_id);

-- 3. Column comment
COMMENT ON COLUMN public.service_charges.page_id IS
  'FK to website_pages.id — scopes this service charge/package to a specific website page.';

-- ============================================================================
-- POST-APPLY VERIFICATION (run in Supabase SQL Editor):
--   SELECT column_name, data_type, is_nullable
--   FROM information_schema.columns
--   WHERE table_name = 'service_charges' AND column_name = 'page_id';
--   SELECT indexname FROM pg_indexes WHERE tablename = 'service_charges';
-- ============================================================================
