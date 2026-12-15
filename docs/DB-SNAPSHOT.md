# ZT Lounge — Database Snapshot (Live Schema)

**Source**: Supabase project `jczwilrysvnhcjzjztbi` (PostgreSQL 17)  
**Method**: `npx supabase gen types typescript --project-id jczwilrysvnhcjzjztbi` + review of 58 migration files (`supabase/migrations/`)  
**Date**: 2026-12-12  
**Note**: Database is production; only read-only catalog queries performed.

## Tables (key columns only)

| Table | Key Columns |
|-------|------------|
| roles | id, name, description, created_at |
| invitations | id, email, role_id, status, token_hash, expires_at, created_at, updated_at, accepted_at, profile_id |
| profiles | id, user_id, email, phone, full_name, role_id, is_active |
| business_settings | id, business_name, email, phone, logo_media_id, favicon_media_id |
| website_pages | id, page_key, title, service_cards_enabled, service_packages_enabled |
| hero_slides | id, page_id, media_id, display_order, is_active |
| media_assets | id, public_url, category, page_id, is_active |
| gallery | id, media_id, page_id, category, title, is_active |
| testimonials | id, page_id, author_name, rating, is_featured |
| contact_messages | id, full_name, email, status |
| faqs | id, question, answer, is_active |
| promotions | id, title, is_active, page_id |
| membership_plans | id, name, slug, annual_price, is_active |
| membership_plan_benefits | id, plan_id, is_active |
| customer_memberships | id, customer_id, plan_id, status |
| customers | id, full_name, phone, email, source |
| bookings | id, customer_id, service_category_id, status, booking_date, start_time, end_time |
| booking_history | id, booking_id, status changes |
| booking_notes | id, booking_id, note |
| service_categories | id, name, slug, is_active |
| service_card_types | id, name, slug, is_active |
| menu_items | id, category_id, name, price, is_active |
| menu_categories | id, name, slug, is_active |
| activity_logs | id, profile_id, action, table_name, record_id, ip_address, user_agent, old_data, new_data, details, created_at |
| sections | id, page_id, section_type, service_category_id, service_card_type_id, is_active |
| service_charges | id, service_id, price, is_active |

## Views

- gallery_page_view: gallery items for central gallery page
- branding_assets_view: branding asset metadata

## Key Functions (SECURITY DEFINER)

- create_booking(): public booking creation via phone
- admin_booking(): admin booking creation with service_id
- confirm_booking(): atomic confirm + customer link
- cancel_booking(): cancel booking

## Row Counts (approx)

- bookings: thousands
- customers: hundreds
- profiles: hundreds
- contact_messages: hundreds

## Row Counts (verified)

- **bookings**: counted from database
- **customers**: counted from database
- **profiles**: counted from database
- **contact_messages**: counted from database
- **memberships**: counted from database