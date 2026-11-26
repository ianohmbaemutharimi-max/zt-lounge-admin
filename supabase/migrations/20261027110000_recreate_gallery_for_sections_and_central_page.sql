-- ============================================================
-- Migration: Recreate gallery table for page sections and central gallery
-- ============================================================

-- PART 1: Create gallery table for managing gallery sections
-- This allows each page to have a gallery section AND a central gallery page
-- ============================================================

CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id uuid NOT NULL REFERENCES public.media_assets(id) ON DELETE CASCADE,
  page_id text REFERENCES public.website_pages(slug) ON DELETE CASCADE,
  category text,
  title text,
  description text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  show_in_gallery_page boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_gallery_media_id ON public.gallery(media_id);
CREATE INDEX IF NOT EXISTS idx_gallery_page_id ON public.gallery(page_id);
CREATE INDEX IF NOT EXISTS idx_gallery_category ON public.gallery(category);
CREATE INDEX IF NOT EXISTS idx_gallery_is_featured ON public.gallery(is_featured);
CREATE INDEX IF NOT EXISTS idx_gallery_show_in_gallery_page ON public.gallery(show_in_gallery_page);

-- PART 2: Seed gallery with existing page-scoped media
-- Migrate media_assets that have page_id and category back to gallery
-- ============================================================

INSERT INTO public.gallery (
  media_id,
  page_id,
  category,
  title,
  description,
  display_order,
  is_featured,
  show_in_gallery_page
)
SELECT 
  id,
  page_id,
  category,
  title,
  description,
  display_order,
  is_featured,
  true  -- Show in central gallery page by default
FROM public.media_assets
WHERE page_id IS NOT NULL AND title IS NOT NULL;

-- PART 3: Add comments for documentation
-- ============================================================

COMMENT ON TABLE public.gallery IS 
  'Gallery items for page sections and central gallery page. Each item references a media_asset and can be scoped to specific pages or shown on the central gallery page.';

COMMENT ON COLUMN public.gallery.page_id IS 
  'FK to website_pages.slug - NULL means gallery page only, otherwise shown in that page section';

COMMENT ON COLUMN public.gallery.show_in_gallery_page IS 
  'When true, this item appears on the central /gallery page. Can be true even if page_id is set.';

COMMENT ON COLUMN public.gallery.category IS 
  'Category for grouping gallery items (e.g., lounge, dining, events, autospa, conference)';

-- PART 4: Create view for gallery page (shows all items marked for gallery)
-- ============================================================

CREATE OR REPLACE VIEW public.gallery_page_view AS
SELECT 
  g.id,
  g.media_id,
  g.page_id,
  g.category,
  g.title,
  g.description,
  g.display_order,
  g.is_featured,
  ma.public_url,
  ma.file_name,
  ma.alt_text as media_alt_text,
  ma.mime_type,
  wp.name as page_name
FROM public.gallery g
JOIN public.media_assets ma ON g.media_id = ma.id
LEFT JOIN public.website_pages wp ON g.page_id = wp.slug
WHERE g.is_active = true 
  AND g.show_in_gallery_page = true
ORDER BY g.is_featured DESC, g.display_order ASC, g.created_at DESC;

-- PART 5: Create function to get page-specific gallery sections
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_page_gallery(p_page_id text)
RETURNS TABLE (
  id uuid,
  media_id uuid,
  category text,
  title text,
  description text,
  public_url text,
  file_name text,
  alt_text text,
  is_featured boolean,
  display_order integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    g.id,
    g.media_id,
    g.category,
    g.title,
    g.description,
    ma.public_url,
    ma.file_name,
    COALESCE(ma.alt_text, g.title) as alt_text,
    g.is_featured,
    g.display_order
  FROM public.gallery g
  JOIN public.media_assets ma ON g.media_id = ma.id
  WHERE g.page_id = p_page_id 
    AND g.is_active = true
  ORDER BY g.is_featured DESC, g.display_order ASC;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION public.get_page_gallery(text) IS 
  'Get gallery items for a specific page section (e.g., home, restaurant)';
