# Initial Audit Findings (2026-12-01)

## Overall Verdict: CRITICAL

### Critical Findings (8)
| ID | Module | Issue | Status |
|----|--------|-------|--------|
| CRIT-01 | Bookings | `service_id` column doesn't exist; actual is `service_category_id` | Requires type fix |
| CRIT-02 | Membership | `customer_memberships` table absent | **Approved for future implementation** |
| CRIT-03 | Staff/Team | `staff`, `staff_availability`, `staff_leave` tables absent | Rejected per Rules 1-5 |
| CRIT-04 | Packages/Charges | `service_charges` table absent | Rejected per Rules 1-5 |
| CRIT-05 | Types | 31 of 42 tables have no TypeScript type | Types need regeneration |
| CRIT-06 | Customers | Type has 4 nonexistent columns; missing 4 actual columns | Type fix required |
| CRIT-07 | Profiles | Type has nonexistent `avatar_url`; missing required `user_id` | Type fix required |
| CRIT-08 | Services | Type missing 7 NOT NULL columns; `price: number` vs `numeric` | Type fix required |

### High Findings (7)
| ID | Module | Issue | Status |
|----|--------|-------|--------|
| HIGH-01 | Bookings | `bookingValidationSchema` validates nonexistent fields (`cancellationReason`, `internalNotes`) | Fix validation schema |
| HIGH-02 | Bookings | UI references `staffName` which doesn't exist in `bookings` | Remove from UI |
| HIGH-03 | Bookings | Client-side `booking_number` generation conflicts with server-side RPC | Fix booking number generation |
| HIGH-04 | Bookings/UI | UI looks up service name via `services.data` but bookings link to `service_categories` | Fix service lookup |
| HIGH-05 | Media | `media_assets` has no TypeScript type | Generate TS type |
| HIGH-06 | Page Sections | `section_type` is TEXT FK to `section_types.key` (not UUID) | Document FK pattern; generate TS types |
| HIGH-07 | Auth | Two separate `getSupabaseAdmin()` definitions exist | Consolidate to single definition |

### Medium Findings (7)
| ID | Module | Issue | Status |
|----|--------|-------|--------|
| MEDIUM-018 | Bookings | `start_time`/`end_time` type says `string` but DB is `time without time zone` | Update type documentation |
| MEDIUM-019 | Bookings | `booking_date` type says `string` but DB is `date` | Update type documentation |
| MEDIUM-020 | Services | `price: number` but DB is `numeric` | Change price type |
| MEDIUM-021 | Repository | `WRITABLE_FIELDS` includes 7 tables that don't exist in DB | Remove nonexistent table references |
| MEDIUM-022 | Repository | `RESPONSE_ALLOWLISTS` includes 4 tables that don't exist | Remove nonexistent table references |
| MEDIUM-023 | Resource Config | `resource-config.ts` references 5 tables that don't exist | Remove nonexistent table references |
| MEDIUM-024 | Validation | `validation/admin.ts` ADMIN_RESOURCES includes 6 tables that don't exist | Remove nonexistent table references |

### Informational Findings (6)
| ID | Module | Issue | Status |
|----|--------|-------|--------|
| INFORMAT-025 | CMS/Page Sections | `section_type` is TEXT FK to `section_types.key` (not UUID) | Document FK pattern |
| INFORMAT-026 | Profiles | `profiles.id` has NO default (unlike most tables) | Document requirement |
| INFORMAT-027 | CMS | `section_types.key` is TEXT PRIMARY KEY (not UUID) | Document primary key pattern |

### Rejected Tables (8 — must not be created)
- `staff`
- `staff_availability`
- `staff_leave`
- `service_charges`
- `file_uploads`
- `notification_queue`
- `system_settings`
- `business_closures`

### Approved Missing Table (1)
- `customer_memberships` — approved for future implementation per `10_DATABASE_DECISIONS.md`

### Existing Structures to Use (5)
- Packages → `package_cards`
- Media → `media_assets`
- Notifications → `notifications`
- Business configuration → `business_settings`
- Services → `services`

### Audit Evidence
- 9 report files in `docs/database-dashboard-audit/`
- 28 documented mismatches with unique IDs
- Live database: Supabase PostgreSQL `jczwilrysvnhcjzjztbi`, PostgreSQL 17.6.1.141, ACTIVE_HEALTHY
- TypeScript types: `src/types/supabase.ts` covers 11 of 42 tables

### Implementation Waiting Condition
- Explicit approval required before any implementation begins
- Per hard rules: "Wait for explicit approval before beginning implementation"
- `10_DATABASE_DECISIONS.md` is the authoritative source for what can/cannot be done

### Files Already in Audit Directory
- `00_AUDIT_CONSOLIDATED.md` — Consolidated overview (8 sections)
- `00_EXECUTIVE_SUMMARY.md` — Executive summary
- `01_DATABASE_INVENTORY.md` — Live DB schema inventory
- `02_DASHBOARD_MODULE_INVENTORY.md` — 26 modules with DB dependencies
- `03_DATABASE_CONTRACT_MISMATCHES.md` — 28 mismatches with IDs/file references
- `04_CRUD_AND_FORM_AUDIT.md` — CRUD status and form validation
- `05_SECURITY_AND_RBAC_AUDIT.md` — RLS policies and auth flow
- `05_SECURITY_AND_RBAC_AUDIT.md` — Security and RBAC findings
- `06_MISSING_DASHBOARD_CAPABILITIES.md` — Missing/UI/read-only capabilities
- `07_RECOMMENDED_FIX_PLAN.md` — 17 prioritized fixes (FP-001 to FP-017)
- `08_EVIDENCE_REGISTER.md` — All 28 findings with evidence
- `10_DATABASE_DECISIONS.md` — Correction strategy with Rules 1-5
- `11_IMPLEMENTATION_PROGRESS.md` — Implementation progress tracking (blank, awaiting findings)

---
Awaiting implementation decisions and explicit approval before any code changes.
# ZT Lounge Admin — Dashboard Database Alignment Implementation

## Goal

Implement the approved database-to-dashboard corrections using `docs/database-dashboard-audit/10_DATABASE_DECISIONS.md`.

The objective is to make the admin dashboard accurately reflect the existing live Supabase schema while preserving approved functionality.

---

## Scope

### 1. Remove rejected table dependencies

The following tables were rejected and must not be introduced:

- `staff`
- `staff_availability`
- `staff_leave`
- `service_charges`
- `file_uploads`
- `notification_queue`
- `system_settings`
- `business_closures`

**Task:** Find and document every dashboard route, component, API endpoint, repository, type, query, mutation, and form that references these tables. Remove or retire unsupported functionality where necessary. Do not leave broken routes or dead imports.

### 2. Use approved existing structures

Where functionality is required, use the existing database structures:

- Packages → `package_cards`
- Media → `media_assets`
- Notifications → `notifications`
- Business configuration → `business_settings`
- Services → `services`

Verify actual columns and relationships before changing queries, forms, or types. Do not assume that similarly named columns exist.

### 3. Correct database contracts

For every affected module:

- Verify table names against the live schema and approved inventory.
- Verify selected and writable columns.
- Verify foreign keys and relationships.
- Correct TypeScript types.
- Correct repository queries and API handlers.
- Correct form fields and validation.
- Remove references to nonexistent columns and tables.
- Preserve existing authorization and RLS protections.

### 4. Customer memberships — audit only

`customer_memberships` is the only approved new table.

For this task:

- Inspect the existing membership implementation and migration proposal.
- Verify the relationship to `customers` and `membership_plans`.
- Identify required constraints, indexes, RLS policies, and lifecycle rules.
- Report any differences between the proposal and live database.
- Do not create the table.
- Do not execute migrations or SQL that changes the database.

---

## Hard rules

1. Read `10_DATABASE_DECISIONS.md` and the consolidated audit before editing.
2. Audit first. Record findings and affected files before making changes.
3. Do not create any of the eight rejected tables or substitute them with new tables.
4. Do not modify the public website repository or unrelated admin functionality.
5. Do not weaken authentication, authorization, RLS, or validation to make code work.
6. Do not execute database migrations, destructive SQL, or production data changes.

---

## Verification (to be completed after implementation)

- Run TypeScript checks.
- Run linting.
- Run relevant unit and integration tests.
- Run production build.
- Search the codebase for all eight rejected table names.
- Verify no active dashboard route depends on a rejected table.
- Verify package, media, notification, business settings, and service modules use the correct existing structures.
- Report any failures that existed before your changes separately.

Do not claim a test passed unless it was actually executed.

---

## Progress and failure handling

Maintain: `docs/database-dashboard-audit/11_IMPLEMENTATION_PROGRESS.md`

Record:

- Initial findings.
- Files changed and reasons.
- Decisions made.
- Commands executed and their results.
- Remaining risks and unresolved issues.

If the same implementation problem fails twice, stop and ask for guidance. Do not keep applying speculative fixes.

---

## Final deliverables

1. Findings report.
2. Complete list of modified files.
3. Summary of corrections by dashboard module.
4. Verification results.
5. Remaining issues.
6. Separate customer-membership migration readiness assessment.

---
Awaiting initial audit findings before implementation begins.
---