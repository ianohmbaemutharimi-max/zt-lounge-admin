-- ============================================================================
-- Migration: Add service_category_id to bookings
-- Purpose: Scope bookings to a service category (in addition to service_id)
--          so bookings can be filtered/reported by service category, not just
--          individual service.
-- ============================================================================

-- 1. Add service_category_id column (idempotent)
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS service_category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL;

-- 2. Index for category-scoped lookups
CREATE INDEX IF NOT EXISTS idx_bookings_service_category_id
  ON public.bookings(service_category_id);

-- 3. Column comment
COMMENT ON COLUMN public.bookings.service_category_id IS
  'FK to service_categories.id — scopes this booking to a service category for reporting/filtering.';

-- ============================================================================
-- POST-APPLY VERIFICATION (run in Supabase SQL Editor):
--   SELECT column_name, data_type, is_nullable
--   FROM information_schema.columns
--   WHERE table_name = 'bookings' AND column_name = 'service_category_id';
--   SELECT indexname FROM pg_indexes WHERE tablename = 'bookings';
-- ============================================================================