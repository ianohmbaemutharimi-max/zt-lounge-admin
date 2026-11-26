-- ============================================================
-- Migration: Create branding_assets table and migrate data
-- ============================================================

-- PART 1: Create branding_assets table
CREATE TABLE IF NOT EXISTS public.branding_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branding_id uuid NOT NULL REFERENCES public.branding(id) ON DELETE CASCADE,
  asset_type_id uuid NOT NULL REFERENCES public.branding_asset_types(id) ON DELETE RESTRICT,
  media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  
  -- Asset metadata
  name text,
  description text,
  version text DEFAULT '1.0',
  
  -- Dimensions (for validation)
  recommended_width integer,
  recommended_height integer,
  
  -- File requirements
  file_formats text[], -- e.g., ['png', 'svg', 'jpg']
  max_file_size integer, -- in bytes
  
  -- Usage context
  usage_notes text,
  download_url text,
  
  -- Status
  is_active boolean DEFAULT true,
  is_approved boolean DEFAULT false,
  display_order integer DEFAULT 0,
  
  -- Audit
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  -- Ensure one asset per type per branding
  UNIQUE(branding_id, asset_type_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_branding_assets_branding_id 
  ON public.branding_assets(branding_id);
CREATE INDEX IF NOT EXISTS idx_branding_assets_asset_type_id 
  ON public.branding_assets(asset_type_id);
CREATE INDEX IF NOT EXISTS idx_branding_assets_media_id 
  ON public.branding_assets(media_id);
CREATE INDEX IF NOT EXISTS idx_branding_assets_is_active 
  ON public.branding_assets(is_active);

-- PART 2: Migrate existing branding data
-- Migrate primary logo
INSERT INTO public.branding_assets (branding_id, asset_type_id, media_id, name, is_active)
SELECT 
  b.id,
  (SELECT id FROM public.branding_asset_types WHERE slug = 'logo-primary'),
  b.primary_logo_media_id,
  'Primary Logo',
  true
FROM public.branding b
WHERE b.primary_logo_media_id IS NOT NULL;

-- Migrate secondary logo
INSERT INTO public.branding_assets (branding_id, asset_type_id, media_id, name, is_active)
SELECT 
  b.id,
  (SELECT id FROM public.branding_asset_types WHERE slug = 'logo-secondary'),
  b.secondary_logo_media_id,
  'Secondary Logo',
  true
FROM public.branding b
WHERE b.secondary_logo_media_id IS NOT NULL;

-- Migrate favicon
INSERT INTO public.branding_assets (branding_id, asset_type_id, media_id, name, is_active)
SELECT 
  b.id,
  (SELECT id FROM public.branding_asset_types WHERE slug = 'favicon-ico'),
  b.favicon_media_id,
  'Favicon',
  true
FROM public.branding b
WHERE b.favicon_media_id IS NOT NULL;

-- PART 3: Drop old columns
ALTER TABLE public.branding 
  DROP COLUMN IF EXISTS primary_logo_media_id,
  DROP COLUMN IF EXISTS secondary_logo_media_id,
  DROP COLUMN IF EXISTS favicon_media_id;

-- Add comments
COMMENT ON TABLE public.branding_assets IS 
  'Branding assets with types and media references. Similar to services pattern.';

COMMENT ON COLUMN public.branding_assets.asset_type_id IS 
  'FK to branding_asset_types (logo-white, favicon-32, social-fb-cover, etc.)';
