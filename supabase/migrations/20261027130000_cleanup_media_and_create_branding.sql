-- ============================================================
-- Migration: Clean up media_assets and create branding table
-- ============================================================

-- PART 1: Clean up media_assets - remove page-specific columns
-- These columns belong in subsystem tables (gallery, hero_slides, etc.)
ALTER TABLE public.media_assets 
  DROP COLUMN IF EXISTS page_id,
  DROP COLUMN IF EXISTS category,
  DROP COLUMN IF EXISTS title,
  DROP COLUMN IF EXISTS description,
  DROP COLUMN IF EXISTS is_featured,
  DROP COLUMN IF EXISTS display_order,
  DROP COLUMN IF EXISTS metadata;

COMMENT ON TABLE public.media_assets IS 
  'Core media storage. Metadata lives in subsystem tables (gallery, hero_slides, etc.)';

-- PART 2: Create branding table
CREATE TABLE IF NOT EXISTS public.branding (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Brand Identity
  brand_name text NOT NULL,
  tagline text,
  mission text,
  vision text,
  
  -- Logos
  primary_logo_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  secondary_logo_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  favicon_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  
  -- Colors
  primary_color text DEFAULT '#000000',
  secondary_color text DEFAULT '#FFFFFF',
  accent_color text DEFAULT '#FF6B35',
  color_palette jsonb DEFAULT '[]'::jsonb,
  
  -- Typography
  primary_font text DEFAULT 'Inter',
  secondary_font text DEFAULT 'Georgia',
  font_config jsonb DEFAULT '{}'::jsonb,
  
  -- Social Media
  social_media_assets jsonb DEFAULT '{}'::jsonb,
  
  -- Guidelines
  logo_usage_rules text,
  color_usage_rules text,
  typography_rules text,
  
  -- Metadata
  is_active boolean DEFAULT true,
  version text DEFAULT '1.0',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Seed from business_settings
INSERT INTO public.branding (
  brand_name,
  tagline,
  primary_logo_media_id,
  favicon_media_id,
  primary_color,
  secondary_color
)
SELECT 
  business_name,
  'Premium Hospitality Experience',
  logo_media_id,
  favicon_media_id,
  '#1a1a1a',
  '#f5f5f5'
FROM public.business_settings
WHERE NOT EXISTS (SELECT 1 FROM public.branding);

CREATE INDEX IF NOT EXISTS idx_branding_is_active ON public.branding(is_active);

COMMENT ON TABLE public.branding IS 
  'Brand identity: logos, colors, fonts, guidelines';

COMMENT ON COLUMN public.branding.color_palette IS 
  'Extended colors: [{"name": "primary", "hex": "#000", "usage": "backgrounds"}]';

COMMENT ON COLUMN public.branding.font_config IS 
  'Font setup: {"primary": {"family": "Inter", "weights": [400, 600, 700]}}';

COMMENT ON COLUMN public.branding.social_media_assets IS 
  'Social assets: {"facebook": {"cover": "media_id", "profile": "media_id"}}';
