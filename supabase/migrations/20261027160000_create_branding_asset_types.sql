-- ============================================================
-- Migration: Create branding asset types lookup table
-- ============================================================

-- PART 1: Create branding_asset_types lookup table
CREATE TABLE IF NOT EXISTS public.branding_asset_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  category text NOT NULL, -- 'logo', 'favicon', 'social', 'document'
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- PART 2: Seed branding asset types
INSERT INTO public.branding_asset_types (name, slug, description, category, display_order) VALUES
-- Logos
('Primary Logo', 'logo-primary', 'Main brand logo (full color)', 'logo', 1),
('Secondary Logo', 'logo-secondary', 'Alternative brand logo', 'logo', 2),
('Logo White', 'logo-white', 'White version for dark backgrounds', 'logo', 3),
('Logo Black', 'logo-black', 'Black version for light backgrounds', 'logo', 4),
('Logo Icon', 'logo-icon', 'Icon-only version (no text)', 'logo', 5),
('Logo Monochrome', 'logo-monochrome', 'Single color version', 'logo', 6),

-- Favicons
('Favicon 16x16', 'favicon-16', 'Favicon 16x16 pixels', 'favicon', 10),
('Favicon 32x32', 'favicon-32', 'Favicon 32x32 pixels', 'favicon', 11),
('Favicon ICO', 'favicon-ico', 'Favicon .ico format', 'favicon', 12),
('Apple Touch Icon', 'favicon-apple', 'Apple touch icon 180x180', 'favicon', 13),
('Android Icon', 'favicon-android', 'Android icon 192x192', 'favicon', 14),

-- Social Media
('Facebook Cover', 'social-fb-cover', 'Facebook cover photo 820x312', 'social', 20),
('Facebook Profile', 'social-fb-profile', 'Facebook profile picture', 'social', 21),
('Instagram Profile', 'social-ig-profile', 'Instagram profile picture', 'social', 22),
('Instagram Story', 'social-ig-story', 'Instagram story template 1080x1920', 'social', 23),
('Twitter Header', 'social-tw-header', 'Twitter header 1500x500', 'social', 24),
('LinkedIn Banner', 'social-li-banner', 'LinkedIn banner 1584x396', 'social', 25),
('YouTube Channel Art', 'social-yt-banner', 'YouTube channel art 2560x1440', 'social', 26),

-- Documents
('Letterhead', 'doc-letterhead', 'Official letterhead template', 'document', 30),
('Business Card', 'doc-business-card', 'Business card design', 'document', 31),
('Email Signature', 'doc-email-signature', 'Email signature logo', 'document', 32),
('Invoice Template', 'doc-invoice', 'Invoice header logo', 'document', 33),
('Presentation', 'doc-presentation', 'Presentation template', 'document', 34);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_branding_asset_types_slug 
  ON public.branding_asset_types(slug);
CREATE INDEX IF NOT EXISTS idx_branding_asset_types_category 
  ON public.branding_asset_types(category);

COMMENT ON TABLE public.branding_asset_types IS 
  'Lookup table for branding asset types (logo-white, favicon-32, social-fb-cover, etc.)';
