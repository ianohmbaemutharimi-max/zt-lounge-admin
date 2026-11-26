-- ============================================================
-- Migration: Update website_pages with real page names
-- ============================================================

-- Update all pages with their actual names from the public website
UPDATE public.website_pages SET name = 'Home', slug = 'home', updated_at = now() WHERE slug = 'page-1';
UPDATE public.website_pages SET name = 'Restaurant', slug = 'restaurant', updated_at = now() WHERE slug = 'page-2';
UPDATE public.website_pages SET name = 'Lounge & Bar', slug = 'lounge', updated_at = now() WHERE slug = 'page-3';
UPDATE public.website_pages SET name = 'VIP Cabins', slug = 'vip', updated_at = now() WHERE slug = 'page-4';
UPDATE public.website_pages SET name = 'Conference', slug = 'conference', updated_at = now() WHERE slug = 'page-5';
UPDATE public.website_pages SET name = 'Events & Celebrations', slug = 'events', updated_at = now() WHERE slug = 'page-6';
UPDATE public.website_pages SET name = 'Grooming & Care', slug = 'grooming-care', updated_at = now() WHERE slug = 'page-7';
UPDATE public.website_pages SET name = 'Contact', slug = 'contact', updated_at = now() WHERE slug = 'page-8';
UPDATE public.website_pages SET name = 'Gallery', slug = 'gallery', updated_at = now() WHERE slug = 'page-9';
UPDATE public.website_pages SET name = 'Restaurant Menu', slug = 'restaurant-menu', updated_at = now() WHERE slug = 'page-10';

-- ============================================================
-- Populate NULL page_id values in related tables
-- ============================================================

-- Menu categories → Restaurant page
UPDATE public.menu_categories SET page_id = 'restaurant' WHERE page_id IS NULL;

-- Events packages
UPDATE public.services SET page_id = 'events' 
WHERE name IN ('Basic Package', 'VIP Package', 'Corporate Package', 'Wedding Package') AND page_id IS NULL;

-- Grooming packages
UPDATE public.services SET page_id = 'grooming-care'
WHERE name IN ('Barbershop Package', 'Auto Spa Package', 'Carpet Cleaning Package') AND page_id IS NULL;
