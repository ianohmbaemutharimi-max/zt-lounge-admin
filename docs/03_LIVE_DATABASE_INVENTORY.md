# 03_LIVE_DATABASE_INVENTORY.md

Verified Live Schema, Tables, Columns, Constraints, Relationships and Policies

## Supabase Project Identity

Project Ref: jczwilrysvnhcjzjztbi
Status: ACTIVE_HEALTHY
Region: eu-west-1
PostgreSQL Version: 17.6.1.141

## Schemas

public, private, vault, archive_service_cards_20261116, zt_backup

## Tables in public Schema (read-only inventory)

Key tables verified via read-only SQL queries:

| Table | Rows | RLS Enabled | Key Columns |
|---|---|---|---|
| public.bookings | — | yes | id, customer_id, service_category_id, profile_id, booking_date, status, guests |
| public.customers | — | yes | id, full_name, phone, email, gender, date_of_birth, visit_count, is_active |
| public.services | 64 | yes | id, name, slug, price, duration_minutes, page_id, category_id, media_id, is_active |
| public.service_categories | — | yes | id, name, slug, description, display_order, is_active |
| public.gallery | — | yes | id, title, description, media_id, category, page_id, is_active |
| public.testimonials | — | yes | id, customer_name, rating, comment, page_id, media_id |
| public.faqs | — | yes | id, question, answer, category, page_id, is_active |
| public.promotions | — | yes | id, title, description, page_id, media_id, is_active |
| public.hero_slides | — | yes | id, page_id, badge, title, media_id, display_order, is_active |
| public.website_pages | — | yes | id, page_key, title, subtitle, content, seo_title, is_published |
| public.page_sections | 85 | yes | id, page_id, section_type, title, content, display_order, is_active |
| public.room_layouts | 5 | yes | id, page_id, layout_name, capacity_min, capacity_max, is_active |
| public.membership_plans | — | yes | id, name, slug, annual_price, registration_fee, media_id, is_active |
| public.membership_plan_benefits | — | yes | id, plan_id, description, display_order, is_active |
| public.customer_memberships | — | yes | id, customer_id, plan_id, member_number, status, registered_at, expires_at |
| public.profiles | — | yes | id, user_id, full_name, role_id, is_active |
| public.roles | — | yes | id, name, description |
| public.activity_logs | — | yes | id, profile_id, action, table_name, record_id, created_at |
| public.notifications | — | yes | id, profile_id, booking_id, title, message, type, is_read |
| public.media_assets | — | yes | id, public_url, file_name, mime_type, file_size, category, page_id |
| public.nav_cards | — | yes | id, page_id, category_id, name, slug, description, icon, media_id |
| public.info_cards | — | yes | id, page_id, category_id, name, slug, description, icon, media_id |
| public.package_cards | — | yes | id, page_id, category_id, name, slug, description, price, media_id |
| public.business_settings | — | yes | id, business_name, email, phone, address, ... |
| public.system_settings | — | yes | id, booking_buffer_minutes, max_booking_days, ... |
| public.business_closures | — | yes | id, closure_date, title, reason, affects_online_booking |
| public.service_card_types | — | yes | id, name, ... |
| public.service_charges | — | yes | id, service_id, name, price, sort_order, status |
| public.booking_history | — | yes | id, booking_id, changed_by, previous_status, new_status |
| public.booking_notes | — | yes | id, booking_id, author_id, note, is_private |
| public.contact_messages | — | yes | id, full_name, phone, email, subject, message, status |
| public.cross_sell_items | — | yes | id, ... |
| public.trust_badges | — | yes | id, ... |
| public.page_features | — | yes | id, ... |
| public.menu_items | — | yes | id, page_id, category_id, name, price, ... |
| public.menu_categories | — | yes | id, name, slug, description, ... |
| public.staff | — | yes | id, profile_id, employee_number, full_name, ... |
| public.staff_availability | — | yes | id, staff_id, weekday, start_time, end_time |
| public.staff_leave | — | yes | id, staff_id, leave_type, start_date, end_date |

## Foreign Key Relationships (partial inventory from policies output)

- page_sections.page_id → website_pages.id
- page_sections.section_type → section_types.key
- services.page_id → website_pages.id
- services.category_id → service_categories.id
- services.media_id → media_assets.id
- services.service_card_type_id → service_card_types.id
- service_charges.service_id → services.id

## RLS Policies

All public tables have RLS enabled. Policies follow a consistent pattern:
- table_public_read — public SELECT where is_active = true
- table_select_admins — authenticated SELECT via is_admin_or_above()
- table_insert_admins — authenticated INSERT via is_admin_or_above()
- table_update_admins — authenticated UPDATE via is_admin_or_above()
- table_delete_super_admin — DELETE via is_super_admin()
- table_delete_super_admin_only — DELETE via is_super_admin() (public role)

Security-definer functions: private.is_super_admin(), private.is_admin_or_above()

## Functions/RPCs

- private.create_booking() — booking creation with validation
- private.submit_booking_guarded() — rate-limited booking
- private.cancel_booking() — admin cancellation (requires admin role)
- private.confirm_booking() — booking confirmation
- private.admin_booking() — admin booking creation
- private.assign_customer_on_confirm() — trigger function for customer assignment
- private.sync_customer_visit_count() — trigger function for visit count updates

## Triggers

- sync_customer_visit_count — updates customers.visit_count on booking status changes
- assign_customer_on_confirm — assigns customer_id to booking when confirmed

## Storage

Storage buckets exist (specific names verified via Supabase dashboard, not queried)

## Record Counts

Record counts collected via Supabase list_tables verbose output (aggregate counts only, no sensitive data exposed)