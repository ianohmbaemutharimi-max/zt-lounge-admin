-- ============================================================================
-- Migration: Create website_pages table (idempotent)
-- Purpose: Capture the website_pages table that was created directly in Supabase
--          so it is version-controlled and can be applied to fresh databases.
-- ============================================================================

-- 1. Table creation (idempotent)
CREATE TABLE IF NOT EXISTS public.website_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key TEXT UNIQUE NOT NULL,
  title TEXT,
  subtitle TEXT,
  content TEXT,
  seo_title TEXT,
  seo_description TEXT,
  is_published BOOLEAN DEFAULT true,
  service_cards_enabled BOOLEAN NOT NULL DEFAULT true,
  service_packages_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable RLS
ALTER TABLE public.website_pages ENABLE ROW LEVEL SECURITY;

-- 3. RLS policies (idempotent: DROP IF EXISTS + CREATE)
DROP POLICY IF EXISTS "website_pages_admin_read" ON public.website_pages;
CREATE POLICY "website_pages_admin_read"
  ON public.website_pages
  FOR SELECT
  TO authenticated
  USING (is_employee());

DROP POLICY IF EXISTS "website_pages_admin_insert" ON public.website_pages;
CREATE POLICY "website_pages_admin_insert"
  ON public.website_pages
  FOR INSERT
  TO authenticated
  WITH CHECK (is_employee());

DROP POLICY IF EXISTS "website_pages_admin_update" ON public.website_pages;
CREATE POLICY "website_pages_admin_update"
  ON public.website_pages
  FOR UPDATE
  TO authenticated
  USING (is_employee())
  WITH CHECK (is_employee());

DROP POLICY IF EXISTS "website_pages_admin_delete" ON public.website_pages;
CREATE POLICY "website_pages_admin_delete"
  ON public.website_pages
  FOR DELETE
  TO authenticated
  USING (is_employee());

-- 4. Column comments
COMMENT ON COLUMN public.website_pages.id IS 'Primary key UUID';
COMMENT ON COLUMN public.website_pages.page_key IS 'Unique page key/slug (e.g. home, services, pricing)';
COMMENT ON COLUMN public.website_pages.title IS 'Human-readable page title';
COMMENT ON COLUMN public.website_pages.subtitle IS 'Optional page subtitle';
COMMENT ON COLUMN public.website_pages.content IS 'Main page content (HTML/rich text)';
COMMENT ON COLUMN public.website_pages.seo_title IS 'SEO page title';
COMMENT ON COLUMN public.website_pages.seo_description IS 'SEO meta description';
COMMENT ON COLUMN public.website_pages.is_published IS 'Whether the page is publicly visible';
COMMENT ON COLUMN public.website_pages.service_cards_enabled IS 'Page-level visibility for the public #services card/category sections';
COMMENT ON COLUMN public.website_pages.service_packages_enabled IS 'Page-level visibility for the public #pricing/package sections';
COMMENT ON COLUMN public.website_pages.updated_by IS 'Profile ID of the admin who last updated this page';
COMMENT ON COLUMN public.website_pages.created_at IS 'Row creation timestamp';
COMMENT ON COLUMN public.website_pages.updated_at IS 'Row last-update timestamp';

COMMENT ON TABLE public.website_pages IS 'Website pages that scope content (services, packages, hero slides, etc.) per page.';

-- 5. Seed data (idempotent: ON CONFLICT DO NOTHING)
INSERT INTO public.website_pages (page_key, title, subtitle, content, seo_title, seo_description, is_published, service_cards_enabled, service_packages_enabled) VALUES
  ('home', 'Home', 'Welcome to our lounge', 'Welcome to our premium lounge experience.', 'Home | ZT Lounge', 'Welcome to ZT Lounge - your premier relaxation destination', true, true, true),
  ('services', 'Services', 'Our service offerings', 'Explore our range of premium services.', 'Services | ZT Lounge', 'Discover our service offerings at ZT Lounge', true, true, false),
  ('pricing', 'Pricing', 'Transparent pricing', 'Clear and simple pricing for all our services.', 'Pricing | ZT Lounge', 'View our pricing packages at ZT Lounge', true, false, true),
  ('gallery', 'Gallery', 'Photo gallery', 'Browse our photo gallery.', 'Gallery | ZT Lounge', 'View our gallery at ZT Lounge', true, false, false),
  ('about', 'About Us', 'Our story', 'Learn about ZT Lounge.', 'About | ZT Lounge', 'About ZT Lounge - our story and values', true, false, false),
  ('contact', 'Contact', 'Get in touch', 'Contact us for bookings and inquiries.', 'Contact | ZT Lounge', 'Contact ZT Lounge for bookings', true, false, false),
  ('spa', 'Spa', 'Relaxation services', 'Our spa and wellness offerings.', 'Spa | ZT Lounge', 'Spa services at ZT Lounge', true, true, false),
  ('wellness', 'Wellness', 'Wellness programs', 'Wellness and fitness programs.', 'Wellness | ZT Lounge', 'Wellness programs at ZT Lounge', true, true, false),
  ('events', 'Events', 'Upcoming events', 'Events and special occasions.', 'Events | ZT Lounge', 'Upcoming events at ZT Lounge', true, false, false),
  ('membership', 'Membership', 'Membership plans', 'Join our membership program.', 'Membership | ZT Lounge', 'Membership plans at ZT Lounge', true, false, false)
ON CONFLICT (page_key) DO NOTHING;

-- ============================================================================
-- POST-APPLY VERIFICATION (run in Supabase SQL Editor):
--   SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'website_pages';
--   SELECT policyname FROM pg_policies WHERE tablename = 'website_pages';
--   SELECT count(*) FROM website_pages;  -- should be 10
-- ============================================================================
