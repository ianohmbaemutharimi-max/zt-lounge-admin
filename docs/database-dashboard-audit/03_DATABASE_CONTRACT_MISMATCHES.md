# ZT Lounge Admin — Database Contract Mismatches

## Legend

- **Severity:** Critical, High, Medium, Low, Informational
- **Status:** Confirmed (verified against live DB) or Suspected (needs further verification)

---

## CRITICAL MISMATCHES

### MISMATCH-001: bookings.service_id → service_category_id

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Bookings |
| Actual DB Column | `service_category_id` (uuid, FK → service_categories(id)) |
| TypeScript Type | `service_id` (string) |
| File | src/types/supabase.ts line 147 |
| Mismatch | Type references nonexistent column `service_id`; actual column is `service_category_id` |
| Impact | Booking create/edit forms write to nonexistent column; insert/update will fail |
| Evidence | Live DB query: `bookings` table has `service_category_id`, NOT `service_id` |
| Status | Confirmed |

### MISMATCH-002: bookings.staff_id (nonexistent column)

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Bookings |
| Actual DB | No `staff_id` column exists on `bookings` |
| TypeScript Type | `staff_id` (string) at src/types/supabase.ts line 149 |
| Mismatch | Type references `staff_id` which does not exist in the database |
| Impact | Staff assignment on bookings is non-functional |
| Evidence | Live DB schema: `bookings` has `profile_id` but no `staff_id` |
| Status | Confirmed |

### MISMATCH-003: bookings missing columns

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Bookings |
| Missing from Type | `customer_id`, `profile_id`, `guest_id`, `source_page_id`, `booking_number`, `guest_name`, `guest_phone`, `guest_email` |
| TypeScript Type | src/types/supabase.ts lines 136-153 |
| Mismatch | Type omits 8 columns that exist in the live database |
| Impact | Customer/guest data not tracked in booking type; booking number not managed |
| Evidence | Live DB: `bookings` has all these columns; TypeScript type does not |
| Status | Confirmed |

### MISMATCH-004: bookings.cancellation_reason / internal_notes (nonexistent)

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Bookings |
| Actual DB | `notes` column exists; `cancellation_reason` and `internal_notes` do NOT exist |
| TypeScript Type | `cancellation_reason: string \| null`, `internal_notes: string \| null` at src/types/supabase.ts lines 139, 146 |
| Validation Schema | `cancellationReason`, `internalNotes` at src/lib/booking-validation.ts lines 107-108 |
| Mismatch | Type and validation reference nonexistent columns; actual column is `notes` |
| Impact | Data written to `cancellation_reason`/`internal_notes` is silently dropped; `notes` column unused |
| Evidence | Live DB schema + booking-validation.ts |
| Status | Confirmed |

### MISMATCH-005: customer_memberships table does not exist

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Membership |
| Actual DB | Table `customer_memberships` is ABSENT from live public schema |
| Code References | src/lib/membership-handler.ts (entire file), src/lib/repository.ts line 147 (WRITABLE_FIELDS), src/lib/resource-config.ts lines 136-140, src/lib/validation/admin.ts line 37 (ADMIN_RESOURCES), src/app/api/admin/[resource]/route.ts lines 243-258 |
| Mismatch | Application code extensively references a table that does not exist |
| Impact | All membership creation/renewal/cancellation operations will fail with "relation does not exist" |
| Evidence | Live DB table list does not include `customer_memberships` |
| Status | Confirmed |

### MISMATCH-006: staff/staff_availability/staff_leave tables do not exist

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Staff/Team |
| Actual DB | Tables `staff`, `staff_availability`, `staff_leave` are ABSENT |
| Code References | src/lib/repository.ts lines 115-117 (WRITABLE_FIELDS), src/lib/resource-config.ts lines 44-52, src/lib/validation/admin.ts lines 15-17 (ADMIN_RESOURCES), lines 80-82 (ORDERABLE/FILTERABLE/SEARCHABLE) |
| Mismatch | Code references tables that do not exist |
| Impact | Staff management module is completely non-functional |
| Evidence | Live DB table list |
| Status | Confirmed |

### MISMATCH-007: service_charges table does not exist

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | Packages/Charges |
| Actual DB | Table `service_charges` is ABSENT |
| Code References | src/lib/repository.ts line 112 (WRITABLE_FIELDS), src/lib/resource-config.ts lines 141-145, src/lib/validation/admin.ts lines 34, 69, 133, 56 (DEDICATED_ROUTE_ONLY_RESOURCES) |
| Mismatch | Code references table that does not exist |
| Impact | Service charges management is non-functional |
| Evidence | Live DB table list |
| Status | Confirmed |

### MISMATCH-008: src/types/supabase.ts missing 31 tables

| Field | Value |
|-------|-------|
| Severity | Critical |
| Module | All |
| Actual DB | 42 base tables exist |
| TypeScript Type | Only 11 tables defined |
| Missing Tables | media_assets, package_cards, membership_plans, membership_plan_benefits, membership_disclaimers, service_categories, website_pages, page_sections, section_types, guests, hero_slides, gallery, testimonials, promotions, faqs, contact_messages, nav_cards, info_cards, branding, branding_assets, cross_sell_items, trust_badges, room_layouts, page_features, page_seo, invitations, booking_services, booking_customer_reconciliation_audit, media_separation_plan |
| File | src/types/supabase.ts |
| Mismatch | 31 of 42 tables have no TypeScript type definition |
| Impact | All operations on these tables are untyped; runtime errors not caught at compile time |
| Evidence | Comparison of types/supabase.ts vs live DB table list |
| Status | Confirmed |

## HIGH MISMATCHES

### MISMATCH-009: customers.type has nonexistent columns

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Customers |
| Nonexistent in Type | `date_of_birth`, `gender`, `marketing_opt_in`, `notes` |
| Missing from Type | `source` (NOT NULL), `phone_normalized`, `visit_count` (NOT NULL), `created_by` |
| File | src/types/supabase.ts lines 192-205 |
| Mismatch | Type has 4 columns that don't exist; missing 4 columns that do exist |
| Impact | Customer forms attempt to write to nonexistent columns; actual customer metadata invisible |
| Evidence | Live DB customers table vs types/supabase.ts |
| Status | Confirmed |

### MISMATCH-010: profiles.type has nonexistent avatar_url, missing user_id

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Profiles/Staff |
| Nonexistent in Type | `avatar_url` |
| Missing from Type | `user_id` (NOT NULL, FK → auth.users) |
| File | src/types/supabase.ts lines 270-301 |
| Mismatch | Type references `avatar_url` which doesn't exist; omits `user_id` which is NOT NULL |
| Impact | Profile creation will fail on NOT NULL `user_id` constraint; avatar_url is written but not stored |
| Evidence | Live DB profiles table vs types/supabase.ts |
| Status | Confirmed |

### MISMATCH-011: services.type missing NOT NULL columns

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Services |
| Missing from Type | `service_card_type_id` (NOT NULL), `page_id`, `category_id`, `page_scope`, `icon`, `created_by`, `updated_by` |
| Type Issue | `price: number` but actual is `numeric` |
| File | src/types/supabase.ts lines 303-337 |
| Mismatch | Type omits 7 columns including a NOT NULL column without default |
| Impact | Service creation will violate NOT NULL constraint on `service_card_type_id` |
| Evidence | Live DB services table vs types/supabase.ts |
| Status | Confirmed |

### MISMATCH-012: media_assets has no TypeScript type at all

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Media Library |
| Actual DB | `media_assets` table exists with `media_type` ENUM |
| TypeScript Type | None defined |
| Missing Columns | All 21 columns including `media_type` enum, `file_name`, `content_hash`, `public_url`, `display_id` |
| File | src/types/supabase.ts |
| Mismatch | Table completely absent from TypeScript types |
| Impact | Media library operations are untyped; enum values not validated client-side |
| Evidence | Live DB has media_assets; types/supabase.ts does not reference it |
| Status | Confirmed |

### MISMATCH-013: bookingValidationSchema has nonexistent fields

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Bookings |
| Nonexistent Fields | `cancellationReason`, `internalNotes` |
| File | src/lib/booking-validation.ts lines 107-108 |
| Mismatch | Validation schema validates fields that don't exist in the database |
| Impact | Validation passes but data is silently dropped by repository allowlist |
| Evidence | booking-validation.ts vs live DB bookings table |
| Status | Confirmed |

### MISMATCH-014: UI references staffName which doesn't exist

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Bookings UI |
| Nonexistent Field | `staffName` |
| File | src/features/bookings/bookings-view.tsx lines 231, 359 |
| Mismatch | UI displays `b.staffName` but bookings table has no staff column |
| Impact | Staff column always shows "—" (undefined) |
| Evidence | bookings-view.tsx vs live DB bookings table |
| Status | Confirmed |

### MISMATCH-015: Client-side booking_number generation conflicts with RPC

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Bookings |
| Issue | UI generates `booking_number` client-side (`ZT-${1000 + Date.now() % 100000}`) |
| File | src/features/bookings/bookings-view.tsx line 139 |
| Actual DB | `booking_number` is NOT NULL with no default; `admin_booking` RPC generates it server-side |
| Mismatch | Client generates value that server also generates; potential duplicates |
| Impact | Duplicate booking numbers; conflicts with server-generated values |
| Evidence | bookings-view.tsx line 139 vs booking-handler.ts lines 73-87 |
| Status | Confirmed |

### MISMATCH-016: Wrong service lookup in bookings UI

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Bookings UI |
| Issue | UI looks up service name via `services.data` using `serviceCategoryId` |
| File | src/features/bookings/bookings-view.tsx line 215 |
| Actual DB | Bookings link to `service_categories`, not `services` |
| Mismatch | Wrong table used for service name lookup |
| Impact | Wrong service name displayed for bookings |
| Evidence | bookings-view.tsx line 215 vs live DB foreign keys |
| Status | Confirmed |


### MISMATCH-017: Duplicate getSupabaseAdmin() definitions

| Field | Value |
|-------|-------|
| Severity | High |
| Module | Auth/Supabase Client |
| Issue | Two separate `getSupabaseAdmin()` functions |
| Files | src/lib/supabase/server.ts line 78, src/lib/supabase/admin.ts line 4 |
| Mismatch | Duplicate function definitions; potential confusion about which to use |
| Impact | Service-role key could be imported into client code by mistake |
| Evidence | Both files define `getSupabaseAdmin()` |
| Status | Confirmed |

## MEDIUM MISMATCHES

## MEDIUM MISMATCHES

### MISMATCH-018: bookings end_time/start_time type mismatch

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Bookings |
| TypeScript | `start_time: string`, `end_time: string` |
| Actual DB | `time without time zone` |
| File | src/types/supabase.ts lines 143, 145 |
| Mismatch | Type says string but DB is time type |
| Impact | Time formatting may need adjustment; potential serialization issues |
| Evidence | types/supabase.ts vs live DB |
| Status | Confirmed |

### MISMATCH-019: bookings booking_date type mismatch

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Bookings |
| TypeScript | `booking_date: string` |
| Actual DB | `date` |
| File | src/types/supabase.ts line 138 |
| Mismatch | Type says string but DB is date type |
| Impact | Date serialization/deserialization may need special handling |
| Evidence | types/supabase.ts vs live DB |
| Status | Confirmed |

### MISMATCH-020: services price type mismatch

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Services |
| TypeScript | `price: number` |
| Actual DB | `numeric` |
| File | src/types/supabase.ts line 312 |
| Mismatch | Type says number but DB is numeric (decimal) |
| Impact | Precision loss possible for currency values |
| Evidence | types/supabase.ts vs live DB |
| Status | Confirmed |

### MISMATCH-021: WRITABLE_FIELDS references nonexistent tables

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Repository |
| Nonexistent Tables | `service_charges`, `staff`, `staff_availability`, `staff_leave`, `customer_memberships`, `notification_queue`, `file_uploads` |
| File | src/lib/repository.ts lines 99-150 |
| Mismatch | WRITABLE_FIELDS includes tables that don't exist in the DB |
| Impact | Generic repository operations on these tables will fail at runtime |
| Evidence | repository.ts WRITABLE_FIELDS vs live DB table list |
| Status | Confirmed |

### MISMATCH-022: RESPONSE_ALLOWLISTS references nonexistent tables

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Repository |
| Nonexistent Tables | `system_settings`, `business_closures`, `notification_queue`, `file_uploads` |
| File | src/lib/repository.ts lines 58-88 |
| Mismatch | RESPONSE_ALLOWLISTS includes tables that don't exist |
| Impact | Read operations on these tables will fail |
| Evidence | repository.ts RESPONSE_ALLOWLISTS vs live DB table list |
| Status | Confirmed |

### MISMATCH-023: resource-config.ts references nonexistent tables

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Resource Config |
| Nonexistent Tables | `staff`, `staff-availability`, `staff-leave`, `customer-memberships`, `service-charges` |
| File | src/lib/resource-config.ts lines 44-52, 136-140, 141-145 |
| Mismatch | RESOURCE_CONFIG references tables that don't exist |
| Impact | Generic resource operations will fail |
| Evidence | resource-config.ts vs live DB table list |
| Status | Confirmed |

### MISMATCH-024: validation/admin.ts ADMIN_RESOURCES references nonexistent tables

| Field | Value |
|-------|-------|
| Severity | Medium |
| Module | Validation |
| Nonexistent Tables | `staff`, `staff-availability`, `staff-leave`, `file-uploads`, `service_charges`, `customer-memberships` |
| File | src/lib/validation/admin.ts lines 15-17, 19, 34, 37 |
| Mismatch | ADMIN_RESOURCES set includes tables that don't exist |
| Impact | Generic API routes will accept requests for tables that don't exist |
| Evidence | validation/admin.ts vs live DB table list |
| Status | Confirmed |

## INFORMATIONAL

### MISMATCH-025: page_sections.section_type is TEXT FK to section_types.key

| Field | Value |
|-------|-------|
| Severity | Informational |
| Module | CMS/Page Sections |
| Actual DB | `section_type` is TEXT FK to `section_types.key` (not UUID) |
| Mismatch | Unusual FK pattern (text instead of uuid) |
| Impact | Section type references use string keys; must match exactly |
| Evidence | Live DB foreign key: page_sections_section_type_fkey |
| Status | Confirmed |

### MISMATCH-026: profiles.id has no default value

| Field | Value |
|-------|-------|
| Severity | Informational |
| Module | Profiles |
| Actual DB | `id` column has NO default (unlike most other tables which use gen_random_uuid()) |
| Impact | Profile inserts must explicitly provide id |
| Evidence | Live DB profiles table |
| Status | Confirmed |

### MISMATCH-027: Section types use text primary key

| Field | Value |
|-------|-------|
| Severity | Informational |
| Module | CMS |
| Actual DB | `section_types.key` is TEXT PRIMARY KEY (not UUID) |
| Impact | Non-standard primary key type |
| Evidence | Live DB section_types table |
| Status | Confirmed |