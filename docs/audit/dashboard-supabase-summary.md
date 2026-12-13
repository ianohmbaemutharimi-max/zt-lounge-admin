# Dashboard ↔ Supabase Integration Audit — EXECUTIVE SUMMARY

**Audit Date:** 2026-12-01  
**Branch:** `migration/remove-drizzle`  
**Audit Type:** Code-Path Verification (Database unverified)  
**Completion:** Phases 1-2 Complete (25%), Phases 3-8 Blocked

---

## AUDIT STATUS

### ✅ COMPLETED PHASES

**Phase 1: Baseline Established**
- Complete architecture inventory
- 25 dashboard pages mapped
- 42 configured resources documented
- 41 API routes traced
- Authentication and authorization layer verified
- Repository security features documented

**Phase 2: Dashboard-to-Database Map**
- 13 major features traced end-to-end
- UI → API → Repository → Database chains verified at code level
- Authorization gates confirmed
- Specialized handlers documented
- Page-scoped resources identified

### ⏸️ BLOCKED PHASES (Cannot Complete Without Database Access)

**Phase 3: Database-to-Dashboard Map** ⚠️ BLOCKED
- Requires: Live Supabase database connection
- Purpose: Verify table existence, RLS policies, grants
- Critical: 9 tables reported absent in previous audit

**Phase 4: CRUD Verification** ⏸️ BLOCKED
- Requires: Runtime testing against live database
- Purpose: Verify writes actually persist

**Phase 5: Reverse Synchronization** ⏸️ BLOCKED
- Requires: Database write access + dashboard observation
- Purpose: Verify dashboard reflects database changes

**Phase 6-8:** Dependent on Phase 3 results

---

## KEY FINDINGS

### 1. DASHBOARD COVERAGE

#### Dashboard Controls EXIST for:

**Core Operations (Verified Code Paths):**
1. ✅ **Bookings** — Full CRUD, state machine, RPC-based creation
2. ✅ **Customers** — Full CRUD, totalVisits enrichment
3. ✅ **Services** — Full CRUD, page-scoped, canonical media
4. ✅ **Gallery** — Full CRUD, page-scoped, canonical media
5. ✅ **Media Library** — Upload, metadata update (limited), replace, delete
6. ✅ **Promotions** — Full CRUD, page-scoped, canonical media
7. ✅ **Testimonials** — CRUD (ZT-owned fields), Google sync integration
8. ✅ **Membership Plans** — Full CRUD, super-admin only
9. ✅ **Customer Memberships** — Assign, renew, cancel (specialized handler)
10. ✅ **Team Management** — Profiles, roles, invitations (super-admin only)
11. ✅ **Notifications** — List (owner-scoped), mark read, create
12. ✅ **Website CMS** — Pages, hero slides, FAQs
13. ✅ **Business Settings** — View, update, branding management
14. ✅ **Google Reviews** — Sync, approve, display order
15. ✅ **Menu Items** — Full CRUD, page-scoped
16. ✅ **Contact Messages** — View, reply, status management

**Total Features with UI:** 16+ major features

#### Dashboard Pages WITHOUT Backend (UI Only):
- `/dashboard/chat` — AI assistant (no database persistence identified)

---

### 2. DATABASE OPERATIONS VERIFICATION

#### ✅ CODE-VERIFIED Operations:

**Create Operations:**
- Bookings (via `admin_booking()` RPC)
- Customers (direct insert)
- Services, Gallery, Promotions (direct insert)
- Media Assets (via upload route)
- Membership Plans (direct insert, super-admin)
- Customer Memberships (via `MembershipHandler`, specialized)
- Team Invitations (super-admin only)
- Notifications (owner-injected)
- Website content (pages, slides, FAQs)

**Update Operations:**
- Bookings (status via dedicated route)
- Customers (generic update)
- Services, Gallery, Promotions (generic update)
- Media Assets (alt_text and category only)
- Membership Plans (super-admin only)
- Customer Memberships (status and notes only)
- Profiles (super-admin, self-protection)
- Notifications (owner-scoped)
- Website content

**Delete Operations:**
- Most resources support soft delete (is_active = false)
- Hard delete via generic route (authorization-gated)
- Team members: Hard delete with auth.users cascade (super-admin, self-protection)

**Specialized Operations:**
- Booking confirmation (via `confirm_booking()` RPC)
- Booking status updates (state machine)
- Membership renewal (extends expiry)
- Membership cancellation (terminal state)
- Google reviews sync (upsert)

---

### 3. CRITICAL ISSUES (From Previous Audits + Current Code Analysis)

#### 🚨 HIGH PRIORITY

**1. Nine Tables Potentially Absent from Database**

Previous audit (CRIT-02 through CRIT-04, MEDIUM-021 through MEDIUM-024) reported these tables absent:

1. **customer_memberships** ⚠️ CRITICAL
   - Extensive code exists (MembershipHandler, 3 lifecycle routes, UI integration)
   - Used in customers view (line 45, 95-99)
   - Dedicated API routes for assign/renew/cancel
   - **If absent:** All membership operations fail with "relation does not exist"
   - **Status:** MUST VERIFY IN PHASE 3

2. **staff**, **staff_availability**, **staff_leave** ⚠️ HIGH
   - Referenced in ADMIN_RESOURCES, WRITABLE_FIELDS, resource-config
   - No dashboard UI identified
   - **If absent:** Staff management non-functional (but unused)
   - **Status:** Previous audit confirmed absent

3. **service_charges** ⚠️ MEDIUM
   - Dedicated route exists: `/api/admin/services/[slug]/charges`
   - Marked as DEDICATED_ROUTE_ONLY_RESOURCES
   - **If absent:** Service charges management fails
   - **Status:** Previous audit confirmed absent

4. **system_settings** ⚠️ LOW
   - In resource-config and repository allowlists
   - No dashboard UI identified
   - **If absent:** No visible impact (unused)

5. **business_closures** ⚠️ LOW
   - In resource-config and repository allowlists
   - No dashboard UI identified
   - **If absent:** No visible impact (unused)

6. **notification_queue** ⚠️ LOW
   - Internal queue for email/SMS
   - In repository allowlists
   - **If absent:** Notification queueing may fail

7. **file_uploads** ⚠️ LOW
   - Internal tracking table
   - In resource-config and repository allowlists
   - **If absent:** Upload tracking may fail (but media_assets works)

**ACTION REQUIRED:** Connect to Supabase and run:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'customer_memberships',
  'staff', 'staff_availability', 'staff_leave',
  'service_charges',
  'system_settings', 'business_closures',
  'notification_queue', 'file_uploads'
);
```

---

**2. Notifications RLS Status Unclear**

- Previous audit (ZT-SEC-002): "RLS enabled but zero policies"
- Migration `20261009_070000_notifications_owner_scoped_rls.sql` claims to add policies
- Application layer enforces `profile_id = auth.profile.id`
- Generic route had filter inside loop (AUDIT-003), now fixed in dedicated route
- **Status:** Code-level protection exists, RLS status unverified
- **ACTION REQUIRED:** Query `pg_policies` for notifications table

---

**3. Dual getSupabaseAdmin() Implementations**

- `src/lib/supabase/admin.ts` — Synchronous, typed
- `src/lib/supabase/server.ts` — Async, untyped
- Different routes import from different sources
- **Impact:** Inconsistent usage patterns, potential type safety issues
- **Status:** Confirmed in code (admin.ts lines 24-34, server.ts line 78)
- **ACTION REQUIRED:** Consolidate to single implementation

---

**4. Media Assets Limited Write Access**

- Writable fields: **ONLY** `alt_text` and `category` (repository.ts:138)
- Read-only: `public_url`, `file_name`, `mime_type`, `file_size`, `width`, `height`
- **Impact:** Cannot correct file metadata errors via dashboard
- **Status:** Confirmed (previous finding ZT-CRD-001)
- **Workaround:** Use media replace route to re-upload file

---

#### ⚠️ MEDIUM PRIORITY

**5. Contract Mapping Inconsistency**

- **bookings**, **staff**, **notifications**, **contact_messages** → camelCase API
- **customers**, **services**, **ALL OTHERS** → snake_case API
- **Impact:** UI must know which contract each resource uses
- **Status:** Intentional design (mapping.ts:40-64)
- **Note:** Customers and services MUST use snake_case (UI expects it)

**6. Upload Route Mixed Auth Pattern**

- Uses `getSupabaseServer()` (anon key) for user auth
- Switches to `getSupabaseAdmin()` (service-role) for storage upload
- **Impact:** Service role bypasses RLS
- **Status:** Confirmed (previous finding AUDIT-010)
- **Justification:** May be required for storage bucket access

**7. Activity Logs Details Not Persisted**

- Call-site contract includes `details` parameter
- Repository only persists: profile_id, action, table_name, record_id, created_at
- **Impact:** Audit trail lacks detailed context
- **Status:** Confirmed (audit/logger.ts:61)

---

### 4. AUTHORIZATION ARCHITECTURE

#### Role Hierarchy

**Two Roles:**
1. **super_admin** — System owner, full access
2. **admin** — Operational admin, limited access

**Obsolete Role (Removed):**
- **manager** — Removed in two-role simplification

#### Authorization Gates

**Route-Level:**
- `withAdminAuth` → Requires admin or super_admin
- `withContentManagerAuth` → Requires admin or super_admin
- `withSuperAdminAuth` → Requires super_admin ONLY

**Super-Admin-Only Resources:**
- Membership plans & benefits (product catalog)
- Roles & profiles (team structure)
- Google/Gmail/WhatsApp integrations
- Branding management
- Team invitations

**Self-Action Prevention:**
- Admins cannot modify their own status
- Admins cannot delete their own account
- Enforced at lines 495, 645 (admin/[resource]/[id]/route.ts)

**Owner-Scoped Resources:**
- Notifications filtered to `profile_id = auth.profile.id`
- Server-side enforcement, not client-side

#### RLS Status (Unverified)

**Code-Level Protection:** ✅ Strong  
**RLS Verification:** ⏸️ Blocked (requires database access)

Previous audit reported:
- 6 tables with "RLS enabled but no policies"
- notifications was one of them
- Migration 20261009 claims to add notifications RLS
- Other 5 tables status unknown

---

### 5. SPECIALIZED BUSINESS LOGIC

#### BookingHandler (`src/lib/booking-handler.ts`)

**Purpose:** Enforce booking integrity constraints

**Features:**
- Create via `admin_booking()` RPC (server-generated booking_number)
- Status state machine (pending → confirmed/cancelled/no_show, etc.)
- Confirmation via `confirm_booking()` RPC (creates/links customer)
- History tracking
- Validation enforcement

**Integration:** Fully integrated into generic `[resource]` routes via handler detection

#### MembershipHandler (`src/lib/membership-handler.ts`)

**Purpose:** Enforce membership business contract

**Server-Derived Fields (Never Client-Writable):**
- `member_number` — Database sequence
- `registered_at` — Assignment timestamp
- `expires_at` — Calculated (registered_at + 1 year)
- `annual_price_snapshot` — From plan at assignment time
- `registration_fee_snapshot` — From plan at assignment time

**Lifecycle:**
- Assign: Creates membership with server-derived fields
- Update: Status transitions only (customer_id/plan_id immutable)
- Renew: Extends expires_at by one year, updates price snapshots
- Cancel: Sets status = "cancelled" (terminal state)

**State Machine:**
- pending → active, cancelled
- active → cancelled, expired
- expired → cancelled
- cancelled → (terminal)

**Integration:** Fully integrated into generic routes via handler detection

---

### 6. PAGE-SCOPED RESOURCES

**Resources Requiring page_id Context:**

Defined in `src/lib/page-scope.ts`:
- services
- gallery
- promotions
- hero_slides
- faqs
- nav_cards, info_cards, package_cards
- media_assets (optional)

**Enforcement:**
- Generic routes check `PAGE_SCOPED_RESOURCES.has(resource)`
- Requires `?page_id=...` query parameter
- Prevents cross-page content leakage

**Purpose:** Multi-tenant-like content isolation per website page

---

### 7. REPOSITORY SECURITY FEATURES

#### Field-Level Access Control

**IMMUTABLE_FIELDS** (Always stripped from client input):
- id, created_at, updated_at, created_by, uploaded_by
- booking_number (server-generated)
- role_id (admin-only via dedicated route)
- is_approved (workflow-controlled)

**SENSITIVE_FIELDS** (Never in API responses):
- password_hash, secret, api_key
- ip_address, user_agent
- old_data, new_data (audit columns)
- internal_notes, cancellation_reason

**WRITABLE_FIELDS** (Per-table allowlist for creates/updates):
- 29 tables configured
- Prevents unauthorized column writes
- Canonical media migration: removed legacy image_url from writable fields

**RESPONSE_ALLOWLISTS** (Per-table allowlist for reads):
- 29 tables configured
- Prevents sensitive column exposure
- Fallback: Excludes SENSITIVE_FIELDS + IMMUTABLE_FIELDS

#### Schema-Resilient Column Resolution

**Feature:** Graceful degradation for missing columns
- Tracks columns that don't exist via `schemaIncomplete` Map
- Prunes missing columns from subsequent queries
- Prevents 500 errors from optional columns

**Example:** `notifications.entity_type` and `entity_id` are optional (added in later migration)

---

### 8. DATABASE SCHEMA TIMELINE

**Total Migrations:** 68 SQL files in `supabase/migrations/`

**Key Migrations:**
- `20260813` — Media library infrastructure
- `20260818` — Team invitations
- `20260824` — Booking RPC functions
- `20260926` — Google reviews canonical
- `20261009` — Notifications owner-scoped RLS
- `20261026` — Membership plans
- `20261027*` — Large schema restructuring (12 migrations)
- `20261129` — Profiles RLS and signup trigger

**Latest Migration:** 2026-11-29

**Migration Gaps:**
- Previous audit reported tables absent
- Code references tables that may not have migrations
- **Requires verification via database introspection**

---

## ANSWERS TO AUDIT QUESTIONS

### 1. How many database tables exist?
**STATUS:** ⏸️ CANNOT ANSWER — Database access required  
**Previous Audit:** Identified ~30 tables, reported 9 absent  
**Code References:** 42 resources configured

### 2. How many are represented in the dashboard?
**CODE-VERIFIED:** 42 resources configured  
**UI-VERIFIED:** 16+ major features with dedicated dashboard pages  
**PARTIAL UI:** booking-history, booking-notes (inline, not dedicated pages)  
**NO UI:** staff tables, system_settings, business_closures, notification_queue, file_uploads

### 3. How many can the dashboard read?
**CODE-VERIFIED:** All 42 configured resources have read operations  
**RUNTIME-VERIFIED:** ⏸️ Blocked (requires database)

### 4. How many support verified create operations?
**CODE-VERIFIED:** 25+ tables have create operations  
**RUNTIME-VERIFIED:** ⏸️ Blocked

### 5. How many support verified update operations?
**CODE-VERIFIED:** 25+ tables have update operations  
**LIMITATIONS:** media_assets (alt_text and category only)  
**RUNTIME-VERIFIED:** ⏸️ Blocked

### 6. How many support verified activate/deactivate operations?
**CODE-VERIFIED:** Most tables with `is_active` column support toggle  
**IMPLEMENTATION:** Soft delete pattern (is_active = true/false)  
**RUNTIME-VERIFIED:** ⏸️ Blocked

### 7. How many support verified delete or soft-delete operations?
**CODE-VERIFIED:** Generic routes support DELETE for all resources  
**PATTERN:** Soft delete preferred (is_active = false)  
**HARD DELETE:** Team members (with auth.users cascade)  
**RUNTIME-VERIFIED:** ⏸️ Blocked

### 8. Which tables are completely unmanaged?
**NO UI IDENTIFIED:**
- staff, staff_availability, staff_leave (also may not exist)
- system_settings (may not exist)
- business_closures (may not exist)
- notification_queue (internal, may not exist)
- file_uploads (internal, may not exist)
- activity_logs (read-only, audit trail)

### 9. Which features have incomplete CRUD?
**INCOMPLETE:**
- **media_assets** — Read + limited update (alt_text, category only)
- **testimonials** — Google-owned fields read-only
- **notifications** — Create/update owner-scoped only

**SPECIALIZED (Not Generic CRUD):**
- **bookings** — Uses RPCs, not direct CRUD
- **customer_memberships** — Uses MembershipHandler

### 10. Which dashboard actions currently fail or are blocked?
**POTENTIALLY FAILING (If Tables Absent):**
- Customer membership assignment ⚠️ CRITICAL
- Staff management (but no UI exists)
- Service charges management (dedicated route exists)
- System settings operations (but no UI exists)

**RUNTIME STATUS:** ⏸️ Cannot verify without database

### 11. Does the dashboard automatically reflect database changes?
**CLIENT-SIDE REFRESH:**
- React Query with configurable refetch intervals
- Manual invalidation after mutations
- Window focus refetch enabled for bookings (bookings-view.tsx:74)

**REALTIME SUBSCRIPTIONS:**
- Code exists: `use-notification-subscription.ts` (Supabase Realtime)
- Scope: Notifications only
- Status: ⏸️ Cannot verify active subscriptions without runtime test

**AUTOMATIC SYNC:** Likely NO for most resources (manual refresh required)

### 12. Which settings cannot be controlled from the dashboard?

**A. Database Schema & Configuration:**
- Table structure, columns, constraints
- RLS policy definitions
- Database functions and triggers
- Indexes
- Database extensions
- Grants and permissions

**B. Supabase Project Settings:**
- Authentication provider configuration
- API keys (rotation)
- Storage bucket configuration
- Realtime configuration
- Edge Functions
- Database connection pooling

**C. External Service Configuration:**
- Google OAuth credentials (env vars)
- Gmail OAuth credentials (env vars)
- WhatsApp integration credentials (env vars)
- Email provider (Resend API key)
- Domain and DNS

**D. Environment Variables:**
- All `.env.local` values
- Deployment configuration

**E. Static Frontend Content:**
- Component code
- Styling and layout
- Navigation structure
- Dashboard permissions (hardcoded)

### 13. What are the most serious security issues?

**VERIFIED CODE-LEVEL:**
1. ✅ Authorization gates properly implemented
2. ✅ Owner-scoping enforced server-side for notifications
3. ✅ Self-action prevention for profile management
4. ✅ IMMUTABLE_FIELDS protection
5. ✅ SENSITIVE_FIELDS exclusion
6. ⚠️ Dual getSupabaseAdmin() implementations (consistency issue, not exploit)
7. ⚠️ Upload route mixed auth (may be intentional for storage)

**UNVERIFIED (Requires Database Access):**
1. ⏸️ RLS policies actual enforcement
2. ⏸️ Database grants alignment with code expectations
3. ⏸️ Tables existence (critical for membership operations)

**FROM PREVIOUS AUDITS (Unverified Current Status):**
- Notifications RLS gap (claimed fixed in migration 20261009)
- handle_new_user() role assignment (risk of privilege escalation)

### 14. What should be fixed first?

**PRIORITY 1 (BLOCKER):**
1. **Verify customer_memberships table exists** — Critical feature may be broken
2. **Verify notifications RLS policies** — Security boundary

**PRIORITY 2 (TECHNICAL DEBT):**
3. **Consolidate getSupabaseAdmin()** — Single implementation
4. **Verify absent tables status** — Clean up dead code or add migrations

**PRIORITY 3 (ENHANCEMENT):**
5. **Expand media_assets writable fields** — Allow metadata corrections
6. **Add activity_logs details persistence** — Richer audit trail

---

## CONCLUSION

### What We Know (Code-Verified)

✅ **Dashboard architecture is well-structured:**
- 25 pages mapped
- 42 resources configured
- 41 API routes traced
- Proper authorization gates
- Comprehensive security layers
- Specialized handlers for complex business logic
- Page-scoped resource isolation

✅ **Code paths are complete for all major features:**
- Bookings, customers, services, gallery, media, promotions, testimonials
- Membership plans and customer memberships
- Team management
- Notifications
- Website CMS
- Business settings

✅ **Security is robust at code level:**
- Field-level access control
- Owner-scoping for sensitive data
- Self-action prevention
- Super-admin restrictions enforced

### What We Don't Know (Database Access Required)

⏸️ **Database state:**
- Which tables actually exist
- RLS policies active
- Grants and permissions
- Orphaned tables

⏸️ **Runtime behavior:**
- Do writes persist?
- Do reads return data?
- Are errors handled correctly?
- Does realtime sync work?

⏸️ **Critical uncertainties:**
- **customer_memberships table** — Major feature risk
- **staff tables** — Dead code or missing UI?
- **service_charges table** — Dedicated route may fail
- **notifications RLS** — Security boundary unclear

### Confidence Level

**Code Architecture:** 95% confidence — Complete and correct  
**Database Alignment:** 40% confidence — 9 tables potentially absent  
**Runtime Verification:** 0% confidence — No testing performed  
**Overall System Health:** 60% confidence — Good architecture, uncertain database state

### Critical Path Forward

**To complete this audit, you MUST:**

1. **Connect to Supabase database** (read-only sufficient)
2. **Run table existence query**
3. **Query RLS policies**
4. **Verify grants**
5. **Test one create/update operation** (e.g., customer membership)

**Without database access, this audit is 25% complete.**

---

## DELIVERABLES

### ✅ Completed Documents

1. `docs/audit/dashboard-supabase-baseline.md` — Complete architecture inventory
2. `docs/audit/dashboard-to-database-map.md` — Feature-to-database tracing
3. `docs/audit/dashboard-supabase-progress.md` — Progress tracking
4. `docs/audit/dashboard-supabase-summary.md` — This document

### ⏸️ Blocked Documents

5. `docs/audit/database-to-dashboard-map.md` — Requires database introspection
6. `docs/audit/dashboard-crud-gaps.md` — Requires runtime verification
7. `docs/audit/dashboard-sync-audit.md` — Requires change testing
8. `docs/audit/dashboard-security-and-control-boundaries.md` — Requires RLS verification

---

**Audit Status:** INCOMPLETE — 25% Complete  
**Blocking Issue:** No Supabase database access  
**Next Step:** Connect to database and complete Phase 3

**Audit End: 2026-12-01T08:35:00Z**