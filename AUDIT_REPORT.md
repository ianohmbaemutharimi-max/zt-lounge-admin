# ZT Lounge Admin — Live Workspace Verification Audit Report

**Audit Date:** 2026-11-28  
**Workspace:** `c:\Users\ADMIN\Desktop\zt-lounge-system\zt-lounge-admin`  
**Auditor:** Cline (AI Coding Agent)  
**Mode:** Read-only audit — no source files modified

---

## 1. Executive Summary

The ZT Lounge Admin dashboard is a Next.js 16 App Router application with Supabase Auth and Drizzle ORM. The codebase shows evidence of significant prior remediation work (auth header spoofing fixed, dedicated notification routes with owner scoping, centralized auth utilities). However, the **current workspace has a broken TypeScript build** (40 errors in a corrupted source file), **missing ESLint configuration**, **outdated generated database types**, and a **security vulnerability in the generic CRUD API** where the notifications owner filter can be bypassed when no query parameters are supplied.

**Overall condition:** Functional but not buildable. Critical build errors must be resolved before any production deployment. Security findings are partial — previous auth header spoofing is fixed, but a new bypass vector exists in the generic resource API.


---

## 2. Workspace Status

| Property | Value |
|----------|-------|
| Workspace root | `c:\Users\ADMIN\Desktop\zt-lounge-system\zt-lounge-admin` |
| Git remote | `origin: https://github.com/ianohmbaemutharimi-max/zt-lounge-admin.git` |
| Current branch | `master` |
| Current commit | `d19b8dc` — "Upload complete ZT Lounge Admin project" |
| HEAD matches origin/master | Yes |
| Uncommitted changes | None (modified files). Untracked: `drizzle/` directory |
| Framework | Next.js 16.2.6 (App Router under `src/app`) |
| React | 19.2.6 |
| TypeScript | 5.9.3 |
| Package manager | npm (package-lock.json present) |
| ORM | Drizzle ORM 0.45.2 (PostgreSQL dialect) |
| Auth | Supabase Auth (`@supabase/ssr` 0.12.4, `@supabase/supabase-js` 2.112.2) |
| E2E tests | Playwright 1.62.1 |

---

## 3. Architecture Map (continued)

### 3.3 Authentication & Authorization Flow

```
Request → proxy.ts (middleware) → createMiddlewareClient → getSession()
                                    ↓
                              /dashboard/*: requireAdmin(req) → getServerSession()
                                    ↓
                              supabase.auth.getUser() → profiles JOIN roles
                                    ↓
                              Check is_active, role_name against ADMIN_ROLES
```

**Auth wrappers:**
- `requireAdmin(req, allowedRoles)` — requires `super_admin` or `admin`
- `requireSuperAdmin(req)` — requires `super_admin` only
- `withAdminAuth(handler)` — API route HOF wrapping with `requireAdmin`
- `withSuperAdminAuth(handler)` — API route HOF for super_admin only
- `withContentManagerAuth(handler)` — API route HOF (same roles as admin)

**Session clients:**
- `getSupabaseServerReadOnly()` — Server Components (read-only cookies)
- `getSupabaseServer()` — Route Handlers / Server Actions (writable cookies)
- `getSupabaseAdmin()` — Service role (bypasses RLS) — **TWO implementations exist**

### 3.4 Repository Layer (`src/lib/repository.ts`)

Generic `Repository` class with findAll, findAllMatching, findById, create, update, delete, batchDelete, count methods. Field security includes IMMUTABLE_FIELDS, SENSITIVE_FIELDS, WRITABLE_FIELDS (per-table allowlist), RESPONSE_ALLOWLISTS (per-table read allowlist), and schema-resilient column resolution.

### 3.5 Client API Layer (`src/lib/api.ts`)

- `useResource(resource, params)` hook — TanStack Query-based CRUD
- `api` object — imperative methods: list, listPaged, get, create, update, delete, batchDelete, plus domain-specific methods (confirmBooking, setBookingStatus, syncGoogleReviews, notification methods)

### 3.6 Database Schema (Drizzle: `src/db/schema.ts`)

34+ tables defined including: roles, profiles, media_assets, business_settings, system_settings, website_pages, hero_slides, service_categories, services, service_charges, menu_categories, menu_items, staff, staff_availability, staff_leave, customers, bookings, booking_history, booking_notes, notifications, activity_logs, gallery, file_uploads, testimonials, contact_messages, faqs, promotions, business_closures, notification_queue, invitations, membership_plans, membership_plan_benefits, customer_memberships, branding, branding_assets, google_connections, google_review_sync_runs.

### 3.7 Generated Supabase Types (`src/types/supabase.ts`)

**SEVERELY OUTDATED** — only 12 of 34+ tables represented:
activity_logs, booking_history, booking_notes, business_settings, bookings, customers, notifications, profiles, services, staff, testimonials

**MISSING from types:** media_assets, gallery, faqs, promotions, hero_slides, website_pages, service_categories, service_charges, menu_items, menu_categories, staff_availability, staff_leave, file_uploads, contact_messages, membership_plans, membership_plan_benefits, customer_memberships, branding, google_connections, google_review_sync_runs, notification_queue, invitations, business_closures.

---

## 4. Verified Issue Register

### Issue ID: AUDIT-001
**Severity:** Critical  
**Category:** Build / Compilation  
**File:** `src/features/customers/customers-view.tsx`, lines 346-356  
**Current behavior:** TypeScript compilation fails with 40 errors. Lines 346-356 contain double-escaped quotes (`\\"` instead of `"`) and literal `\\n` sequences instead of actual newlines, corrupting JSX syntax.  
**Expected behavior:** File compiles cleanly under `tsc --noEmit`.  
**Reproduction:** Run `npm run typecheck` → 40 errors all in this file.  
**Root cause:** Source file corruption — likely from an automated transformation or erroneous edit that double-escaped JSX attribute values.  
**Impact:** Complete build failure. TypeScript cannot compile. Production deployment impossible.  
**Recommended fix:** Restore lines 346-356 to proper JSX syntax (single-quoted HTML attributes, actual newlines).

### Issue ID: AUDIT-002
**Severity:** Critical  
**Category:** Build / Configuration  
**File:** Project root — missing ESLint config  
**Current behavior:** `npm run lint` fails: "ESLint couldn't find an eslint.config.(js|mjs|cjs) file." ESLint v9 requires the flat config format.  
**Expected behavior:** `npm run lint` executes successfully.  
**Reproduction:** Run `npm run lint` → configuration error.  
**Root cause:** ESLint was upgraded to v9.39.4 but the configuration file was not migrated from `.eslintrc.*` to `eslint.config.js`.  
**Impact:** Linting cannot run. Code quality issues undetected.  
**Recommended fix:** Create `eslint.config.js` using `eslint-config-next` flat config format.

### Issue ID: AUDIT-003
**Severity:** High  
**Category:** Security — Authorization Bypass  
**File:** `src/app/api/admin/[resource]/route.ts`, lines 96-125  
**Current behavior:** The notifications owner filter (`filters["profile_id"] = auth.profile.id`) is placed **inside** the `for (const [key, value] of url.searchParams.entries())` loop at lines 97-125. When a request has **no query parameters**, the loop body never executes, so `filters["profile_id"]` is never set. A request to `GET /api/admin/notifications` (no params) via the generic route bypasses the application-level profile filter.  
**Expected behavior:** The owner filter should be applied unconditionally for the `notifications` resource, regardless of whether query parameters are present.  
**Reproduction:** Call `GET /api/admin/notifications?resource=notifications` with no filter params → returns all notifications instead of only the authenticated admin's.  
**Root cause:** The ownership boundary code is nested inside the query-parameter parsing loop instead of being applied after it.  
**Impact:** Any authenticated admin could potentially read another admin's notifications via the generic API route.  
**Note:** A dedicated `notifications/route.ts` exists with proper owner scoping (line 32), but the generic route remains vulnerable.  
**Recommended fix:** Move the `if (resource === "notifications") { filters["profile_id"] = auth.profile.id; }` block outside the `for` loop, after line 125.

### Issue ID: AUDIT-004
**Severity:** High  
**Category:** Security — Data Integrity  
**File:** `src/lib/repository.ts`, lines 132 and 144  
**Current behavior:** `notifications` WRITABLE_FIELDS includes `profile_id` (line 132), meaning a client creating a notification via `POST /api/admin/notifications` could set `profile_id` to another user's ID. `media_assets` WRITABLE_FIELDS is limited to only `alt_text` and `category` (line 144).  
**Expected behavior:** `profile_id` should NOT be client-writable for notifications; it should be derived server-side from `auth.profile.id`.  
**Reproduction:** `POST /api/admin/notifications` with body `{ "profile_id": "another-admin-id", "title": "...", "message": "..." }` — the generic route would create a notification owned by another admin.  
**Root cause:** `profile_id` is in `WRITABLE_FIELDS` for notifications, allowing client-side override of ownership.  
**Impact:** Cross-admin notification spoofing — an admin could create notifications appearing to belong to another admin.  
**Recommended fix:** Remove `profile_id` from `WRITABLE_FIELDS.notifications` and set it server-side in the route handler (or repository create call).

### Issue ID: AUDIT-005
**Severity:** High  
**Category:** Security — Inconsistent Service-Role Implementations  
**File:** `src/lib/supabase/admin.ts` vs `src/lib/supabase/server.ts`  
**Current behavior:** Two different `getSupabaseAdmin()` implementations exist:
- `src/lib/supabase/admin.ts` (line 4): **Synchronous**, typed with `Database`, returns `createClient<Database>()`, also exports module-level `supabaseAdmin`
- `src/lib/supabase/server.ts` (line 78): **Async**, untyped, imports `@supabase/supabase-js` dynamically

Different files import from different implementations:
- `src/app/layout.tsx` imports from `@/lib/supabase/server` (async)
- `src/app/api/admin/gmail/oauth/callback/route.ts` imports from `@/lib/supabase/admin` (sync)
- `src/app/api/admin/upload/route.ts` imports from `@/lib/supabase/server` (async)

**Expected behavior:** Single canonical implementation of `getSupabaseAdmin()`.  
**Reproduction:** N/A — code-level inconsistency.  
**Root cause:** Refactoring left two parallel implementations instead of consolidating to one.  
**Impact:** Confusion, potential behavioral differences (sync vs async, typed vs untyped), risk of using the wrong implementation in new code.  

### Issue ID: AUDIT-006
**Severity:** High  
**Category:** Security — RBAC Discrepancy  
**File:** `src/app/api/admin/upload/route.ts`, line 142  
**Current behavior:** Line 142: `if (roleName !== "super_admin")` — only `super_admin` can upload media. However, the comment at line 7 says "RBAC (super_admin, admin only — Phase 2 reconciled; manager is obsolete)", suggesting `admin` should also be allowed.  
**Expected behavior:** Either allow both `super_admin` and `admin` to upload (matching the comment), or update the comment to match the code.  
**Reproduction:** An `admin` user attempts to upload media → receives 403 "Only the Super Admin can upload media".  
**Root cause:** Code was restricted to `super_admin` only but documentation/comment was not updated.  
**Impact:** Regular admins cannot upload media, which may be unintended based on the comment.  
**Recommended fix:** Align code with comment (allow both `super_admin` and `admin`) or update comment to reflect super_admin-only restriction.

### Issue ID: AUDIT-007
**Severity:** High  
**Category:** Data Integrity — Schema/Type Divergence  
**File:** `src/types/supabase.ts` vs `src/db/schema.ts`  
**Current behavior:** Generated Supabase types only cover 12 of 34+ tables defined in the Drizzle schema. Missing tables include: `media_assets`, `gallery`, `faqs`, `promotions`, `hero_slides`, `website_pages`, `service_categories`, `service_charges`, `menu_items`, `menu_categories`, `staff_availability`, `staff_leave`, `file_uploads`, `contact_messages`, `membership_plans`, `membership_plan_benefits`, `customer_memberships`, `branding`, `google_connections`, `google_review_sync_runs`, `notification_queue`, `invitations`, `business_closures`.

Column-level mismatches:
- `profiles`: Types don't include `user_id` column, but `src/lib/auth/server.ts` line 142 queries `.eq("user_id", user.id)`
- `notifications`: Types don't include `entity_type` or `entity_id` columns, but Drizzle schema and `WRITABLE_FIELDS` include them
- `bookings`: Types include `service_id` and `staff_id` but not `profile_id`, `service_category_id`, `guest_name`, `guest_phone`, `guest_email`

**Expected behavior:** Generated types match the actual database schema.  
**Reproduction:** TypeScript code referencing missing tables/columns gets no type safety; runtime queries may fail.  
**Root cause:** `supabase gen types` has not been run after schema migrations.  
**Impact:** TypeScript type safety is unreliable for most database operations. Developers must use `any` casts extensively.  
**Recommended fix:** Run `npx supabase gen types` against the live database to regenerate `src/types/supabase.ts`.

### Issue ID: AUDIT-008
**Severity:** Medium  
**Category:** Functional — Missing Media List Endpoint  
**File:** `src/app/api/admin/media_assets/route.ts`  
**Current behavior:** Only `POST` method exists (register existing storage object). No `GET` method to list media assets through the dedicated route.  
**Expected behavior:** `GET /api/admin/media_assets` should list all media assets with filtering/pagination.  
**Reproduction:** `GET /api/admin/media_assets` → 404 or falls through to generic `[resource]` route.  
**Root cause:** Dedicated media assets route only implements registration, not listing.  
**Impact:** Media library UI must use the generic `[resource]` route instead of a dedicated, typed endpoint.  
**Recommended fix:** Add `GET` handler to `media_assets/route.ts` for listing media assets.

### Issue ID: AUDIT-009
**Severity:** Medium  
**Category:** Security — Mixed Auth in Upload Route  
**File:** `src/app/api/admin/upload/route.ts`  
**Current behavior:** Uses `getSupabaseServer()` (anon key) for user authentication and profile lookup (lines 77-135), then switches to `getSupabaseAdmin()` (service role) for storage upload and database insert (lines 250-323). The service role bypasses RLS.  
**Expected behavior:** Consistent auth pattern — either use the user-scoped client throughout (with appropriate RLS policies) or document why service role is needed for storage.  
**Reproduction:** Code review reveals mixed client usage.  
**Root cause:** Storage operations require service role (bucket access), but user authentication uses anon key. This is a split pattern.  
**Impact:** Service role key is used for database writes, bypassing RLS. If RLS policies are not correctly defined on `media_assets`, this could be a vector for unauthorized data modification.  
**Recommended fix:** Document the service role usage pattern. Ensure RLS policies on `media_assets` are correct even though service role bypasses them (for defense in depth if client key is ever used).

### Issue ID: AUDIT-010
**Severity:** Medium  
**Category:** Security — OAuth Import Path  
**File:** `src/app/api/admin/gmail/oauth/callback/route.ts`, line 16  
**Current behavior:** Imports `getSupabaseAdmin` from `@/lib/supabase/admin` (sync version) while the same pattern in other routes may use `@/lib/supabase/server` (async version). Line 87 calls `getSupabaseAdmin()` without `await` — which works because `admin.ts` version is sync, but is inconsistent with `server.ts` version which is async.  
**Expected behavior:** Consistent import path and usage pattern.  
**Reproduction:** Code inspection shows dual import sources.  
**Root cause:** Issue AUDIT-005 (dual implementations).  
**Impact:** Confusion for maintainers; risk of adding `await` to a sync call or omitting it from an async call during future edits.  
**Recommended fix:** Consolidate to one implementation (see AUDIT-005).

### Issue ID: AUDIT-011
**Severity:** Medium  
**Category:** Functional — Missing Dashboard Pages  
**File:** Various  
**Current behavior:** No dedicated dashboard pages exist for: `activity_logs`, `business_closures`, `contact_messages` (inbox exists but not dedicated management), `faqs`, `service_charges`, `staff_availability`, `staff_leave`.  
**Expected behavior:** Administrative interfaces for all core business tables.  
**Reproduction:** Navigate dashboard — no menu items or routes for these tables.  
**Root cause:** Feature pages not yet built.  
**Impact:** Admins cannot manage these entities through the UI; must use direct database access or generic API.  
**Recommended fix:** Create dashboard pages and API routes for missing tables.

### Issue ID: AUDIT-012
**Severity:** Low  
**Category:** Maintainability — Duplicate getSupabaseAdmin Export  
**File:** `src/lib/supabase/admin.ts`, line 17  
**Current behavior:** Exports both `getSupabaseAdmin()` function and module-level `supabaseAdmin` constant.  
**Expected behavior:** Single export to avoid ambiguity.  
**Reproduction:** Code inspection.  
**Root cause:** Redundant export.  
**Impact:** Minor — two ways to access the same client.  
**Recommended fix:** Remove one export for consistency.

---

## 5. Previous Audit Reconciliation

| Previous Finding | Status | Evidence |
|-----------------|--------|----------|
| **A. Notifications query scoping** — owner filter inside query-param loop | **Partially Fixed** | Dedicated `notifications/route.ts` properly scopes by `auth.profile.id` (line 32), but generic `[resource]/route.ts` still has the filter inside the loop (lines 121-123 inside lines 97-125) — bypassable with no query params |
| **B. Authentication header spoofing** — `x-auth-role`/`x-auth-profile-id` trusted | **Fixed** | `src/lib/auth/server.ts` lines 116-125 explicitly state client headers are NEVER consulted; `src/proxy.ts` lines 139-143 removed response headers; authorization derived solely from `getServerSession()` |
| **C. Service-role integration routes** — Google/Gmail OAuth | **Confirmed (working)** | Both Google and Gmail OAuth flows use `withSuperAdminAuth`, state validation with httpOnly cookie, tokens stored server-side only, no tokens in logs/URLs/responses |
| **D. Media management** — upload/replace/edit/delete | **Partially Implemented** | API endpoints exist for upload (POST), register (POST), replace (PUT), metadata (PATCH), delete (DELETE) — all super_admin only. Missing: dedicated GET list endpoint. UI media library exists (`media-library-view.tsx`). |
| **E. Missing dashboard functionality** — booking history, notes, customers, media, content | **Partially Implemented** | Dedicated pages exist for: bookings, customers, gallery, media, memberships, promotions, services, testimonials, team, settings, website, messages, notifications, external-inbox. Missing: activity_logs, business_closures, faqs, service_charges, staff_availability, staff_leave |
| **F. TypeScript and build status** — compilation | **Not Reproducible (Broken)** | `npm run typecheck` fails with 40 errors in `customers-view.tsx` (double-escaped quotes). Previous audit assumptions about framework versions are correct (Next.js 16, React 19). |

---

## 6. Build and Test Results

| Command | Result | Notes |
|---------|--------|-------|
| `npm run typecheck` (`tsc --noEmit`) | **FAILED** | 40 errors in `src/features/customers/customers-view.tsx` lines 346-356 (double-escaped quotes `\\"`) |
| `npm run lint` (`eslint .`) | **FAILED** | ESLint v9.39.4 cannot find `eslint.config.js` — config not migrated from `.eslintrc.*` |
| `npm run build` (`next build`) | NOT EXECUTED | Typecheck must pass first |
| `npm run test:e2e` (Playwright) | NOT EXECUTED | Requires running dev server and configured `.env.local` |
| `npm run verify:booking-contract` | NOT EXECUTED | Depends on successful build |
| `npm run audit:phase1` | NOT EXECUTED | Depends on successful build |

**Dependencies:** All installed (node_modules present, package-lock.json present). No missing dependencies.

---

## 7. Missing Functionality Map

| Domain | Table | API Route | Dashboard Page | CRUD Status |
|--------|-------|-----------|----------------|-------------|
| Roles | `roles` | `roles/route.ts` (generic) | None | Generic CRUD only |
| Profiles | `profiles` | `[resource]/route.ts` (generic) | Team page (partial) | Partial (team page manages active/inactive) |
| Activity Logs | `activity_logs` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Business Closures | `business_closures` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Contact Messages | `contact_messages` | Dedicated routes exist | External Inbox (partial) | Partial (reply, pending-count only) |
| FAQs | `faqs` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Service Charges | `service_charges` | Dedicated routes exist | None | Dedicated API, no UI |
| Staff Availability | `staff_availability` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Staff Leave | `staff_leave` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Notification Queue | `notification_queue` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Media Assets | `media_assets` | Dedicated routes (no GET list) | Media Library page | Partial (no list endpoint) |
| Bookings | `bookings` | Dedicated routes + generic | Bookings page | Fully implemented |
| Booking History | `booking_history` | `[resource]/route.ts` (generic) | Customer profile modal | Read-only in customer profile |
| Booking Notes | `booking_notes` | `[resource]/route.ts` (generic) | None | Generic CRUD only |
| Customers | `customers` | `[resource]/route.ts` (generic) | Customers page | Fully implemented |
| Membership Plans | `membership_plans` | `[resource]/route.ts` (generic) | Memberships CMS | Fully implemented |
| Customer Memberships | `customer_memberships` | Dedicated routes | Customers page | Fully implemented |

---

## 8. Remediation Roadmap

### P0 — Critical Blockers (must fix before any deployment)

| Issue | Fix | Dependencies |
|-------|-----|--------------|
| AUDIT-001: TypeScript build broken (double-escaped quotes in customers-view.tsx) | Restore lines 346-356 to valid JSX | None |
| AUDIT-002: Missing ESLint config | Create `eslint.config.js` with `eslint-config-next` flat config | None |

### P1 — Security and Correctness

| Issue | Fix | Dependencies |
|-------|-----|--------------|
| AUDIT-003: Notifications owner filter bypass in generic route | Move filter outside query-param loop | P0 fixed (build must work to verify) |
| AUDIT-004: `profile_id` client-writable for notifications | Remove from `WRITABLE_FIELDS`, set server-side | P0 fixed |
| AUDIT-005: Dual `getSupabaseAdmin()` implementations | Consolidate to one (prefer typed sync `admin.ts`) | None |
| AUDIT-006: Upload RBAC discrepancy (super_admin vs admin+super_admin) | Align code with comment or vice versa | None |
| AUDIT-007: Outdated Supabase types | Run `npx supabase gen types` to regenerate | Requires database connection |

### P2 — Functional Completeness

| Issue | Fix | Dependencies |
|-------|-----|--------------|
| AUDIT-008: Missing media_assets GET list endpoint | Add GET handler to `media_assets/route.ts` | P0 fixed |
| AUDIT-011: Missing dashboard pages for 7 tables | Create pages for activity_logs, business_closures, faqs, service_charges, staff_availability, staff_leave, notification_queue | P0 fixed |
| AUDIT-009: Mixed auth pattern in upload route | Document service role usage | None |

### P3 — Performance and Maintainability

| Issue | Fix | Dependencies |
|-------|-----|--------------|
| AUDIT-012: Duplicate `supabaseAdmin` export | Remove redundant export | None |
| General | Run `npm run build` after P0 fixes | P0 fixed |
| General | Run `npm run test:e2e` after build | Build must pass |

### Recommended Implementation Order

1. **Fix AUDIT-001** (customers-view.tsx corruption) — unblocks all TypeScript verification
2. **Fix AUDIT-002** (ESLint config) — unblocks linting
3. **Fix AUDIT-005** (dual getSupabaseAdmin) — reduces security confusion
4. **Fix AUDIT-003** (notifications filter bypass) — security vulnerability
5. **Fix AUDIT-004** (profile_id writable) — security vulnerability
6. **Fix AUDIT-006** (upload RBAC) — functional correctness
7. **Fix AUDIT-007** (regenerate types) — type safety for all DB operations
8. **Fix AUDIT-008** (media GET list) — functional completeness
9. **Fix AUDIT-011** (missing dashboard pages) — functional completeness
10. **Fix AUDIT-009, AUDIT-010, AUDIT-012** — cleanup and consistency

**Dependencies:** P0 items must be complete before any build verification can occur. P1 security items should be addressed before P2 functional items. P1 item AUDIT-007 requires database access to regenerate types.

---

**End of Audit Report**

*This is a read-only audit report. No application source files were modified. All findings are based on static code analysis of the workspace at `c:\Users\ADMIN\Desktop\zt-lounge-system\zt-lounge-admin`, commit `d19b8dc` on branch `master`.*