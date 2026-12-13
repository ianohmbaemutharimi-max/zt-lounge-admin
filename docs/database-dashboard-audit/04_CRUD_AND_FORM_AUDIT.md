# ZT Lounge Admin — CRUD and Form Audit

## Overview

This audit verifies read/create/update/delete operations for every dashboard module against the live database schema. All findings are based on inspection of the live Supabase database and the application source code.

## CRUD Verification by Module

### 1. Dashboard Overview

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read stats | PARTIAL | `/api/dashboard/stats` endpoint exists |
| Read recent bookings | PARTIAL | Uses `api.list("bookings")` with server-side enrichment |
| Read activity | PARTIAL | Uses `activity_logs` table |
| Read notifications | PARTIAL | Uses `notifications` table; scoped to `profile_id` |

**Gaps:** Stats endpoint may query tables/columns that are mismatched.

---

### 2. Bookings

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("bookings")` → `GET /api/admin/bookings` |
| Read (single) | PARTIAL | `api.get("bookings", id)` |
| Create | BROKEN | Client generates `booking_number` (MISMATCH-015) |
| Update | BROKEN | Writes `cancellationReason`/`internalNotes` that don't exist (MISMATCH-004) |
| Delete | NOT IMPLEMENTED | No delete endpoint |
| Status transition | IMPLEMENTED | `PATCH /api/admin/bookings/:id/status` |
| Confirm | IMPLEMENTED | `POST /api/admin/bookings/:id/confirm` via `confirm_booking()` RPC |
### 3. Customers

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("customers")` |
| Read (single) | PARTIAL | `api.get("customers", id)` |
| Create | PARTIAL | WRITABLE_FIELDS: `full_name`, `phone`, `email`, `is_active` |
| Update | PARTIAL | Same as create |
| Delete | NOT IMPLEMENTED | No delete endpoint |

**Gaps:** Type has nonexistent columns; missing actual columns `source`, `phone_normalized`, `visit_count`, `created_by`.

---

### 4. Membership Management

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | BROKEN | References `customer_memberships` table (MISMATCH-005) |
| Create | BROKEN | Same issue |
| Update | BROKEN | Same issue |
| Delete | NOT IMPLEMENTED | — |
| Renew | BROKEN | Same issue |
| Cancel | BROKEN | Same issue |

**Critical:** `customer_memberships` table is completely absent from the live database.

---

### 5. Services

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("services")` |
| Read (single) | PARTIAL | `api.get("services", id)` |
| Create | PARTIAL | WRITABLE_FIELDS includes all columns but `service_card_type_id` (NOT NULL) missing from type (MISMATCH-011) |
| Update | PARTIAL | `api.update("services", id, data)` |
| Delete | NOT IMPLEMENTED | No delete endpoint |

**Critical Gap:** `service_card_type_id` is NOT NULL with no default but missing from TypeScript type.

---

### 6. Service Categories

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("service-categories")` |
| Read (single) | PARTIAL | `api.get("service-categories", id)` |
| Create | PARTIAL | WRITABLE_FIELDS: `name`, `slug`, `description`, `icon`, `display_order`, `is_active`, `page_id` |
| Update | PARTIAL | Same as create |
| Delete | NOT IMPLEMENTED | No delete endpoint |

**Gap:** No TypeScript type for `service_categories` (MISMATCH-008).

---

### 7. Packages (package_cards)

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("package_cards")` |
| Read (single) | PARTIAL | `api.get("package_cards", id)` |
| Create | PARTIAL | WRITABLE_FIELDS: `page_id`, `category_id`, `name`, `slug`, `description`, `tag`, `icon`, `media_id`, `featured`, `is_active`, `display_order`, `price`, `service_card_type_id` |
| Update | PARTIAL | Same as create |
| Delete | NOT IMPLEMENTED | No delete endpoint |

**Gaps:** WRITABLE_FIELDS missing `unit`, `currency`, `price_status`, `price_label`, `price_note`, `price_updated_by`, `legacy_charge_id`, `image_url`, `created_by`, `updated_by`. Many are NOT NULL without defaults (e.g., `page_id`, `service_card_type_id`, `currency`, `price_status`).

---

### 8. Website Pages

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("website-pages")` |
| Read (single) | PARTIAL | `api.get("website-pages", id)` |
| Create | PARTIAL | WRITABLE_FIELDS: `page_key`, `title`, `subtitle`, `content`, `seo_title`, `seo_description`, `service_cards_enabled`, `service_packages_enabled`, `updated_by` |
| Update | PARTIAL | Same as create |
| Delete | NOT IMPLEMENTED | No delete endpoint |

**Critical Gap:** WRITABLE_FIELDS references `page_key`, `subtitle`, `seo_title`, `seo_description` — none of these columns exist in the `website_pages` table (actual columns: `name`, `slug`, `nav_label`, `nav_group`, `nav_order`, `show_in_nav`, `route_path`, `footer_groups`, `footer_order`).

---

### 9. Media Library

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("media_assets")` |
| Read (single) | PARTIAL | `api.get("media_assets", id)` |
| Create | PARTIAL | WRITABLE_FIELDS: only `alt_text`, `category` |
| Update | PARTIAL | Same as create |
| Delete | NOT IMPLEMENTED | — |

**Critical:** `media_assets` has NO TypeScript type at all (MISMATCH-012). WRITABLE_FIELDS only allows 2 of 21 columns.

---

### 10. Page Sections

| Operation | Status | Evidence |
|-----------|--------|----------|
| Read (list) | PARTIAL | `api.list("page-sections")` |
| Read (single) | PARTIAL | `api.get("page-sections", id)` |
| Create | PARTIAL | Generic repo create |
| Update | PARTIAL | Generic repo update |
| Delete | NOT IMPLEMENTED | No delete endpoint |

**Gaps:** No TypeScript type for `page_sections` or `section_types` (MISMATCH-008). `section_type` is TEXT FK to `section_types.key` (MISMATCH-025).

---

### 11-26. Remaining Modules

| Module | Read | Create | Update | Delete | Primary Issue |
|--------|------|--------|--------|--------|---------------|
| Gallery | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Hero Slides | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Promotions | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Nav Cards | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Info Cards | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| FAQs | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Testimonials | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Branding | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| SEO | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Staff/Profiles | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | Type has wrong columns (MISMATCH-010) |
| Roles | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | Super-admin only |
| Notifications | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | Scoped to profile_id |
| Activity Logs | PARTIAL | NOT IMPLEMENTED | NOT IMPLEMENTED | NOT IMPLEMENTED | Read-only |
| Contact Messages | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |
| Invitations | PARTIAL | PARTIAL | PARTIAL | NOT IMPLEMENTED | No TS type |

All modules lack DELETE operations. Activity Logs are the only ones with Create allowed.

**Critical Gaps:** `booking_number` client-side vs server-side conflict; `cancellationReason`/`internalNotes` not in DB; `staffName` displayed but no staff column.