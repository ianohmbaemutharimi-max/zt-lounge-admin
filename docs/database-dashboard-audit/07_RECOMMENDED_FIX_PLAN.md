# ZT Lounge Admin — Recommended Fix Plan

## Priority 1: Critical — Fix Database Schema Mismatches

### FP-001: Regenerate TypeScript Types from Live Database
- **Action:** Run `supabase gen types --project-id jczwilrysvnhcjzjztbi` and update `src/types/supabase.ts`
- **Tables affected:** All 42 base tables + 3 views currently missing from types
- **Dependencies:** None
- **Effort:** High (regenerate ~45 type definitions)
- **Risk:** Low — types generated from authoritative source
- **Evidence:** MISMATCH-008 (31 of 42 tables missing from types/supabase.ts)

### FP-002: Remove References to Nonexistent Tables
- **Action:** Remove references to `customer_memberships`, `staff`, `staff_availability`, `staff_leave`, `service_charges`, `file_uploads`, `notification_queue`, `system_settings`, `business_closures` from `ADMIN_RESOURCES`, `WRITABLE_FIELDS`, `RESPONSE_ALLOWLISTS`, `ORDERABLE_COLUMNS`, `FILTERABLE_FIELDS`, `SEARCHABLE_FIELDS`, `resource-config.ts`, `DEDICATED_ROUTE_ONLY_RESOURCES`
- **Dependencies:** FP-001
- **Effort:** Medium (remove ~9 table references from 6 files)
- **Risk:** Low — these tables don't exist
- **Evidence:** MISMATCH-005, MISMATCH-006, MISMATCH-007, MISMATCH-023

## Priority 2: High — Fix Form Validation and Contract Mismatches

## Priority 3: Medium — Fix RLS and Auth Issues

### FP-012: Consolidate getSupabaseAdmin() definitions
- **Action:** Remove duplicate `getSupabaseAdmin()` from `src/lib/supabase/admin.ts`; keep the one in `src/lib/supabase/server.ts` with proper documentation; add eslint rule to prevent import of admin key into client code
- **Dependencies:** None
- **Effort:** Low
- **Risk:** Low
- **Evidence:** MISMATCH-017 (High severity finding)

### FP-013: Verify RLS policies cover all tables
- **Action:** Ensure every table in the live DB has appropriate RLS policies; add missing policies for tables that may be added later
- **Dependencies:** FP-002 (remove nonexistent table references makes this easier)
- **Effort:** Medium
- **Risk:** Low (preventive measure)
- **Evidence:** MISMATCH-001, MISMATCH-005, MISMATCH-023

### FP-014: Add page scoping to promotions CRUD
- **Action:** Ensure `PAGE_SCOPED_RESOURCES` check in `src/app/api/admin/[resource]/route.ts` includes promotions page_id validation; add `assertPageOwnership` and `assertPageAssignment` for promotions
- **Dependencies:** None (existing code structure)
- **Effort:** Medium (API route changes)
- **Risk:** Low (enhances existing page-scoped functionality)
- **Evidence:** MISMATCH-016 (partially confirmed)
### FP-007: Fix bookingValidationSchema
- **Action:** Remove `cancellationReason` and `internalNotes` from Zod schema; add validation for `notes` (the actual DB column)
- **Dependencies:** FP-003
- **Effort:** Low
- **Risk:** Low
- **Evidence:** MISMATCH-013

### FP-008: Fix booking form fields in UI
- **Action:** Remove `staffName` display; remove `cancellationReason` and `internalNotes` form fields; add `guest_id` and `source_page_id` as read-only fields
- **Dependencies:** FP-003, FP-007
- **Effort:** Medium (UI changes)
- **Risk:** Low
- **Evidence:** MISMATCH-014, MISMATCH-015, MISMATCH-016

### FP-009: Fix customer form fields
- **Action:** Remove `date_of_birth`, `gender`, `marketing_opt_in`, `notes` from forms; add `source` (hidden, default 'manual'), `phone_normalized` (computed), `visit_count` (display-only)
- **Dependencies:** FP-004
- **Effort:** Medium (UI changes)
- **Risk:** Low
- **Evidence:** MISMATCH-009

### FP-010: Fix profile form fields
- **Action:** Remove `avatar_url` from forms; add `user_id` as hidden/display field
- **Dependencies:** FP-005
- **Effort:** Medium (UI changes)
- **Risk:** Low
- **Evidence:** MISMATCH-010

### FP-011: Fix service form fields
- **Action:** Add `service_card_type_id` as required field; fix `price` field to handle `numeric` type; add `service_card_type_id` lookup validation
- **Dependencies:** FP-006
- **Effort:** Medium (UI changes)
- **Risk:** Low
- **Evidence:** MISMATCH-011, MISMATCH-020
### FP-003: Fix bookings TypeScript Type
- **Action:** Update type to use `service_category_id` instead of `service_id`; add missing columns; remove `staff_id`
- **Dependencies:** FP-001
- **Effort:** Medium
- **Risk:** Low
- **Evidence:** MISMATCH-001, MISMATCH-002, MISMATCH-003, MISMATCH-004

### FP-004: Fix customers TypeScript Type
- **Action:** Remove nonexistent columns; add `source`, `phone_normalized`, `visit_count`, `created_by`
- **Dependencies:** FP-001
- **Effort:** Medium
- **Risk:** Low
- **Evidence:** MISMATCH-009

### FP-005: Fix profiles TypeScript Type
- **Action:** Remove `avatar_url`; add `user_id` (NOT NULL, FK → auth.users)
- **Dependencies:** FP-001
- **Effort:** Medium
- **Risk:** Low
- **Evidence:** MISMATCH-010

### FP-006: Fix services TypeScript Type
- **Action:** Add NOT NULL columns; fix `price: number` to `price: string | numeric`
- **Dependencies:** FP-001
- **Effort:** Medium
- **Risk:** Low
## Priority 4: Low — Polish and Cleanup

### FP-015: Remove dead code and comments referencing nonexistent tables
- **Action:** Search and remove any comments, TODO markers, or dead code referencing `customer_memberships`, `staff`, `staff_availability`, `staff_leave`, `service_charges` that are no longer functional
- **Dependencies:** FP-002
- **Effort:** Low
- **Risk:** Low (cleanup only)
- **Evidence:** Codebase audit

### FP-016: Add TypeScript strict mode fixes
- **Action:** Run `tsc --noEmit` after FP-001 through FP-011; fix any new type errors; ensure all table queries use proper types
- **Dependencies:** FP-001 through FP-011
- **Effort:** Medium (type checking and fixes)
- **Risk:** Low (improves code quality)
- **Evidence:** Pre-condition for audit completion

### FP-017: Update documentation
- **Action:** Update `docs/database-dashboard-audit/` with final state after all fixes; mark this audit as completed
- **Dependencies:** FP-001 through FP-016
- **Effort:** Low (documentation only)
- **Risk:** Low (documentation only)
- **Evidence:** Deliverable requirement
- **Evidence:** MISMATCH-011, MISMATCH-020