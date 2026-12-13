# ZT Lounge Admin — Database Inventory

## Source of Truth

Live Supabase PostgreSQL database: project `jczwilrysvnhcjzjztbi` ("zt lounge"), region `eu-west-1`, PostgreSQL 17.6.1.141, status: ACTIVE_HEALTHY.

## Relation Summary

**Total public relations: 45** (42 base tables + 3 views)

### Base Tables (42)

activity_logs, booking_customer_reconciliation_audit, booking_notes, booking_services, bookings, branding, branding_asset_types, branding_assets, business_settings, contact_messages, cross_sell_items, customers, faqs, gallery, guests, hero_slides, info_cards, invitations, media_assets, media_separation_plan, membership_disclaimers, membership_plan_benefits, membership_plans, menu_categories, menu_items, nav_cards, notifications, package_cards, page_features, page_sections, page_seo, profiles, promotions, roles, room_layouts, section_types, service_card_types, service_categories, services, testimonials, trust_badges, website_pages

### Views (3)

branding_assets_view, gallery_page_view, media_assets_view

### Tables NOT in Live Database (referenced by application code)

customer_memberships, staff, staff_availability, staff_leave, service_charges, file_uploads, notification_queue, system_settings, business_closures

---
## Detailed Table Schemas (Part 1)

### bookings

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| booking_number | text | NO | — | — |
| customer_id | uuid | YES | — | customers(id) SET NULL |
| status | text | NO | 'pending'::text | — |
| booking_date | date | NO | — | — |
| start_time | time without time zone | NO | — | — |
| end_time | time without time zone | NO | — | — |
| notes | text | YES | — | — |
| created_by | uuid | YES | — | profiles(id) SET NULL |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |
| guest_name | text | YES | — | — |
| guest_phone | text | YES | — | — |
| guest_email | text | YES | — | — |
| guests | integer | NO | 1 | — |
| special_requests | text | YES | — | — |
| updated_by | uuid | YES | — | profiles(id) SET NULL |
| service_category_id | uuid | YES | — | service_categories(id) RESTRICT |
| profile_id | uuid | YES | — | profiles(id) SET NULL |
| guest_id | uuid | YES | — | guests(id) SET NULL |
| source_page_id | uuid | YES | — | website_pages(id) SET NULL |

### services

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| page_id | uuid | YES | — | website_pages(id) |
| category_id | uuid | YES | — | service_categories(id) |
| name | text | NO | — | — |
| slug | text | NO | — | — |
| description | text | YES | — | — |
| duration_minutes | integer | YES | — | — |
| price | numeric | YES | — | — |
| image_url | text | YES | — | — |
| media_id | uuid | YES | — | media_assets(id) |
| featured | boolean | NO | false | — |
| is_active | boolean | NO | true | — |
| alt_text | text | YES | — | — |
| tag | text | YES | — | — |
| href | text | YES | — | — |
| service_card_type_id | uuid | NO | — | service_card_types(id) |
| display_order | integer | NO | 0 | — |
| page_scope | text | YES | — | — |
| icon | text | YES | — | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |
| created_by | uuid | YES | — | — |
| updated_by | uuid | YES | — | — |

### service_categories

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| slug | text | NO | — | — |
| name | text | NO | — | — |
| description | text | YES | — | — |
| icon | text | YES | — | — |
| page_id | uuid | NO | — | website_pages(id) CASCADE |
| display_order | integer | YES | 0 | — |
| is_active | boolean | YES | true | — |
| created_at | timestamptz | YES | now() | — |
| updated_at | timestamptz | YES | now() | — |

### customers

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| full_name | text | NO | — | — |
| phone | text | NO | — | — |
| email | text | YES | — | — |
| source | text | NO | 'manual'::text | — |
| created_by | uuid | YES | — | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |
| phone_normalized | text | YES | — | — |
| is_active | boolean | NO | true | — |
| visit_count | integer | NO | 0 | — |

### profiles

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | — | PK |
| user_id | uuid | NO | — | auth.users(id) RESTRICT |
| full_name | text | NO | — | — |
| phone | text | YES | — | — |
| role_id | uuid | NO | — | roles(id) |
| is_active | boolean | NO | true | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |

### roles

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| name | text | NO | — | — |
| description | text | YES | — | — |
| created_at | timestamptz | NO | now() | — |

## Detailed Table Schemas (Part 2)

### package_cards

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| page_id | uuid | NO | — | website_pages(id) |
| category_id | uuid | YES | — | service_categories(id) |
| service_card_type_id | uuid | NO | — | service_card_types(id) |
| name | text | NO | — | — |
| slug | text | NO | — | — |
| description | text | YES | — | — |
| tag | text | YES | — | — |
| icon | text | YES | — | — |
| media_id | uuid | YES | — | media_assets(id) |
| alt_text | text | YES | — | — |
| featured | boolean | NO | false | — |
| is_active | boolean | NO | true | — |
| display_order | integer | NO | — | — |
| price | numeric | YES | — | — |
| unit | text | YES | — | — |
| currency | text | NO | 'KES'::text | — |
| price_status | text | NO | 'inactive'::text | — |
| price_label | text | YES | — | — |
| price_note | text | YES | — | — |
| price_updated_by | uuid | YES | — | profiles(id) |
| legacy_charge_id | uuid | YES | — | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |
| created_by | uuid | YES | — | profiles(id) |
| updated_by | uuid | YES | — | profiles(id) |
| image_url | text | YES | — | — |

### media_assets

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| content_hash | varchar | NO | — | — |
| public_url | text | NO | — | — |
| file_size | integer | YES | — | — |
| mime_type | varchar | YES | — | — |
| created_at | timestamptz | YES | now() | — |
| updated_at | timestamptz | YES | now() | — |
| created_by | uuid | YES | — | — |
| updated_by | uuid | YES | — | — |
| file_name | text | YES | — | — |
| alt_text | text | YES | — | — |
| media_type | media_type (enum) | YES | 'general'::media_type | — |
| display_id | integer | NO | nextval('media_display_id_seq') | — |
| page_id | uuid | NO | — | website_pages(id) |
| is_active | boolean | NO | true | — |
| width | integer | YES | — | — |
| height | integer | YES | — | — |
| category | text | YES | 'general'::text | — |

### membership_plans

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| name | text | NO | — | — |
| slug | text | NO | — | — |
| description | text | YES | — | — |
| annual_price | integer | NO | 0 | — |
| registration_fee | integer | NO | 0 | — |
| display_order | integer | NO | 0 | — |
| is_active | boolean | NO | true | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |

### membership_plan_benefits

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| plan_id | uuid | NO | — | membership_plans(id) |
| description | text | NO | — | — |
| display_order | integer | NO | 0 | — |
| is_active | boolean | NO | true | — |
| created_at | timestamptz | NO | now() | — |

### membership_disclaimers

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| category_key | text | NO | — | — |
| title | text | NO | — | — |
| description | text | NO | — | — |
| is_active | boolean | YES | true | — |
| created_at | timestamptz | YES | now() | — |
| updated_at | timestamptz | YES | now() | — |

### guests

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| full_name | text | NO | — | — |
| phone | text | NO | — | — |
| phone_key | text | YES | — | — |
| email | text | YES | — | — |
| customer_id | uuid | YES | — | customers(id) |
| first_seen_at | timestamptz | NO | now() | — |
| last_seen_at | timestamptz | NO | now() | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |

### hero_slides

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| page_id | uuid | NO | — | website_pages(id) |
| badge | text | YES | — | — |
| title | text | YES | — | — |
| highlight | text | YES | — | — |
| subtitle | text | YES | — | — |
| display_order | integer | YES | 0 | — |
| is_active | boolean | YES | true | — |
| media_id | uuid | YES | — | media_assets(id) |
| alt_text | text | YES | — | — |
| cta_text | text | YES | — | — |
| cta_link | text | YES | — | — |
| buttons | text | YES | — | — |
| created_at | timestamptz | YES | now() | — |
| updated_at | timestamptz | YES | now() | — |
| created_by | uuid | YES | — | — |
| updated_by | uuid | YES | — | — |

### website_pages

| Column | Type | Nullable | Default | Foreign Key |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | PK |
| name | text | NO | — | — |
| slug | text | NO | — | — |
| is_active | boolean | NO | true | — |
| service_cards_enabled | boolean | NO | true | — |
| service_packages_enabled | boolean | NO | true | — |
| created_at | timestamptz | NO | now() | — |
| updated_at | timestamptz | NO | now() | — |
| nav_label | text | YES | — | — |
| nav_group | text | YES | — | — |
| nav_order | integer | YES | — | — |
| show_in_nav | boolean | YES | false | — |
| route_path | text | YES | — | — |
| footer_groups | text[] | YES | '{}'::text[] | — |
| footer_order | integer | YES | — | — |

### Enums

| Enum Name | Values |
|-----------|--------|
| media_type | hero, gallery, branding, service, testimonial, promotion, menu, seo, feature, general |