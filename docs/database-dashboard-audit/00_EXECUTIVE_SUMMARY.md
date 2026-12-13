# ZT Lounge Admin — Database-to-Dashboard Contract Audit

## Executive Summary

**Audit Scope:** Comprehensive read-only audit of the ZT Lounge Admin Next.js application against the live Supabase PostgreSQL database (project: `jczwilrysvnhcjzjztbi`, "zt lounge", region: eu-west-1, status: ACTIVE_HEALTHY).

**Overall Verdict: CRITICAL — Severe schema-to-code drift.** The application's TypeScript contracts, repository layer, and UI forms are significantly misaligned with the live database schema. Multiple tables referenced by the application code do not exist in the database, while existing database tables and columns are absent from TypeScript types. The `src/types/supabase.ts` file covers only 11 of 42 base tables and is missing critical tables like `media_assets`, `package_cards`, `membership_plans`, `service_categories`, `website_pages`, `page_sections`, `section_types`, `guests`, `hero_slides`, `gallery`, `testimonials`, `promotions`, `faqs`, `contact_messages`, `nav_cards`, `info_cards`, `branding`, `branding_assets`, `cross_sell_items`, `trust_badges`, `room_layouts`, `page_features`, `page_seo`, `membership_disclaimers`, `membership_plan_benefits`, `invitations`, `booking_services`, and `booking_customer_reconciliation_audit`.

## Critical Issues (Severity: Critical)

| ID | Module | Issue | Impact |
|----|--------|-------|--------|
| CRIT-01 | Bookings | TypeScript type `bookings.service_id` does not exist; actual column is `service_category_id`. Type also references `staff_id` which does not exist. | Create/edit booking forms write to nonexistent columns; RPC calls may fail. |
| CRIT-02 | Membership | `customer_memberships` table does not exist in the live database, but `MembershipHandler`, repository WRITABLE_FIELDS, resource-config, and validation allowlist all reference it. | Membership creation/renewal/cancellation will fail at runtime with "relation does not exist" errors. |
| CRIT-03 | Staff/Profiles | `staff`, `staff_availability`, `staff_leave` tables do not exist but are in `ADMIN_RESOURCES`, `WRITABLE_FIELDS`, `ORDERABLE_COLUMNS`, `FILTERABLE_FIELDS`, `SEARCHABLE_FIELDS`, and `resource-config.ts`. | Staff management module will fail on all CRUD operations. |
| CRIT-04 | Packages/Charges | `service_charges` table does not exist but is referenced in `ADMIN_RESOURCES`, `WRITABLE_FIELDS`, `ORDERABLE_COLUMNS`, `FILTERABLE_FIELDS`, and `DEDICATED_ROUTE_ONLY_RESOURCES`. | Service charges management is non-functional. |
| CRIT-05 | Types | `src/types/supabase.ts` covers only 11 of 42 base tables. Missing 31 tables including `media_assets`, `package_cards`, `membership_plans`, `service_categories`, `website_pages`, `page_sections`, `section_types`, `guests`, `hero_slides`, `gallery`, `testimonials`, `promotions`, `faqs`, `contact_messages`, `nav_cards`, `info_cards`, `branding`, `branding_assets`, `cross_sell_items`, `trust_badges`, `room_layouts`, `page_features`, `page_seo`, `membership_disclaimers`, `membership_plan_benefits`, `invitations`, `booking_services`, `booking_customer_reconciliation_audit`. | TypeScript compilation may pass (types are manually written, not generated), but runtime queries to unmapped tables will fail or return unexpected shapes. |
| CRIT-06 | Customers | TypeScript type `customers` includes `date_of_birth`, `gender`, `marketing_opt_in`, `notes` — none exist in the live table. Missing actual columns `source`, `phone_normalized`, `visit_count`, `created_by`. | Customer forms attempt to write to nonexistent columns; actual customer source/visit data is invisible in the UI. |
| CRIT-07 | Profiles | TypeScript type `profiles` includes `avatar_url` which does not exist. Missing `user_id` column which is NOT NULL and has a FK to `auth.users`. | Profile management reads/writes a nonexistent field; `user_id` is not tracked in the contract. |
| CRIT-08 | Services | TypeScript type `services` missing NOT NULL columns `service_card_type_id`, `page_id`, `category_id`, plus `page_scope`, `icon`, `created_by`, `updated_by`. Type says `price: number` but actual is `numeric`. | Service creation will violate NOT NULL constraints on `service_card_type_id`; price type mismatch. |

## Major Integration Risks (Severity: High)

| ID | Module | Issue | Impact |
|----|--------|-------|--------|
| HIGH-01 | Bookings | `bookingValidationSchema` includes `cancellationReason` and `internalNotes` which are not columns in the `bookings` table. Actual table has `notes` (not `internal_notes`) and no `cancellation_reason`. | Validation passes but repository silently drops these fields; data loss on update. |
| HIGH-02 | Bookings | UI references `staffName` column which does not exist in `bookings` (no `staff_id` column). | Staff column in bookings table displays undefined/null. |
| HIGH-03 | Bookings | UI generates `booking_number` client-side (`ZT-${1000 + Date.now() % 100000}`) but the DB column is NOT NULL with no default. The `admin_booking` RPC generates it server-side. | Duplicate booking numbers possible; conflicts with RPC-generated numbers. |
| HIGH-04 | Services/Gallery | UI looks up service name via `services.data` using `serviceCategoryId`, but bookings link to `service_categories`, not `services`. | Wrong service name displayed for bookings. |
| HIGH-05 | Media | `media_assets` table has a `media_type` ENUM (hero, gallery, branding, service, testimonial, promotion, menu, seo, feature, general) but no TypeScript type exists for this table at all. | Media library operations are untyped; enum values not validated client-side. |
| HIGH-06 | Page Sections | `page_sections.section_type` is a TEXT FK to `section_types.key` (not UUID). TypeScript types don't include this table. | Section type references are untyped. |
| HIGH-07 | Auth | Two separate `getSupabaseAdmin()` definitions exist in `src/lib/supabase/server.ts` and `src/lib/supabase/admin.ts`. | Potential confusion about which admin client to use; service-role key exposure risk. |

## Recommended Priorities

1. **Immediate (Before any production use):** Regenerate `src/types/supabase.ts` from the live database schema using `supabase gen types`. All 42 tables + 3 views must be represented.

2. **Immediate:** Remove or stub references to nonexistent tables (`customer_memberships`, `staff`, `staff_availability`, `staff_leave`, `service_charges`, `file_uploads`, `notification_queue`, `system_settings`, `business_closures`) from `ADMIN_RESOURCES`, `WRITABLE_FIELDS`, `RESPONSE_ALLOWLISTS`, `ORDERABLE_COLUMNS`, `FILTERABLE_FIELDS`, `SEARCHABLE_FIELDS`, and `resource-config.ts`.

3. **High:** Fix `bookings` type and all related code to use `service_category_id` instead of `service_id`; remove `staff_id` references; add missing columns (`customer_id`, `profile_id`, `guest_id`, `source_page_id`, `booking_number`, `guest_name`, `guest_phone`, `guest_email`).

4. **High:** Fix `customers` type to match actual columns; remove nonexistent fields; add `source`, `phone_normalized`, `visit_count`, `created_by`.

5. **High:** Fix `profiles` type to remove `avatar_url` and add `user_id`.

6. **High:** Fix `services` type to add NOT NULL columns and fix `price` type to `numeric`/`string`.

7. **Medium:** Create TypeScript types and contracts for all missing tables (`media_assets`, `package_cards`, `membership_plans`, `membership_plan_benefits`, `membership_disclaimers`, `service_categories`, `website_pages`, `page_sections`, `section_types`, `guests`, `hero_slides`, `gallery`, `testimonials`, `promotions`, `faqs`, `contact_messages`, `nav_cards`, `info_cards`, `branding`, `branding_assets`, `cross_sell_items`, `trust_badges`, `room_layouts`, `page_features`, `page_seo`, `invitations`, `booking_services`, `booking_customer_reconciliation_audit`).

8. **Medium:** Audit and fix all form fields to match actual database columns and nullability constraints.

9. **Medium:** Verify RLS policies (`private.is_admin_or_above()`, `private.is_super_admin()`) exist and are correctly enforced.

---

## Finding Summary

| Severity | Count |
|----------|-------|
| Critical | 8 |
| High | 7 |
| Medium | TBD |
| Low | TBD |
| Informational | TBD |

See detailed findings in:
- `01_DATABASE_INVENTORY.md` — Live database schema
- `02_DASHBOARD_MODULE_INVENTORY.md` — Dashboard modules and dependencies
- `03_DATABASE_CONTRACT_MISMATCHES.md` — All mismatches with file/line references
- `04_CRUD_AND_FORM_AUDIT.md` — CRUD operation verification
- `05_SECURITY_AND_RBAC_AUDIT.md` — Authorization and RLS findings
- `06_MISSING_DASHBOARD_CAPABILITIES.md` — Missing capabilities
- `07_RECOMMENDED_FIX_PLAN.md` — Prioritized fix plan
- `08_EVIDENCE_REGISTER.md` — Evidence register