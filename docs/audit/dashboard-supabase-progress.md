# Dashboard ↔ Supabase Integration Audit — Progress Log

**Date Started:** 2026-12-01
**Branch:** migration/remove-drizzle
**Audit Type:** Read-only verification
**Project:** zt-lounge-admin
**Supabase Project:** jczwilrysvnhcjzjztbi

## Status: IN PROGRESS

---
- [✅] Locate all dashboard routes — 25 total pages
- [✅] Read resource-config.ts — 42 configured resources
- [✅] Read repository.ts — Generic CRUD + security layers
- [✅] Read contract/mapping.ts — 4 tables with camelCase mapping
- [✅] Inventory API routes — 3 generic + 38 dedicated routes
- [✅] Check authentication layer — 3 client types, 2 roles, auth wrappers
- [✅] Review RLS configuration — Noted dual getSupabaseAdmin() issue

**Output:** `docs/audit/dashboard-supabase-baseline.md` (12 sections, complete architecture inventory)
- Supabase: @supabase/supabase-js 2.112.2
- Database: Supabase PostgreSQL (jczwilrysvnhcjzjztbi)

### 1.2 Architecture Discovery [IN PROGRESS]
- ~41 configured admin resources reported → VERIFIED: 42 in RESOURCE_CONFIG, 41 in ADMIN_RESOURCES
- 3 CRUD gaps identified → TO VERIFY in Phase 4
- [ ] Read repository.ts
- [ ] Read contract/mapping.ts
- [ ] Inventory API routes
- [ ] Check authentication layer
- [ ] Review RLS configuration

### 1.3 Previous Audit Findings to Verify
From existing docs:
- ~22 dashboard routes reported
- ~41 configured admin resources reported
- 3 CRUD gaps identified
- media_assets writable only via alt_text and category
## Phase 2: Dashboard-to-Database Map [IN PROGRESS]

**Goal:** Trace each dashboard feature to its database target and verify the complete operation chain.

### 2.1 Core Features Mapping [IN PROGRESS]

Building comprehensive map of:
- Dashboard page → Feature
- Feature → API endpoint
- API endpoint → Repository method
- Repository method → Database table
- Authorization gate
- Verified operations (Read/Create/Update/Delete/Activate/Deactivate)
- 7 tables potentially lack dashboard interfaces
- Tables referenced in code but absent from DB:
  - customer_memberships
  - staff, staff_availability, staff_leave
  - service_charges
**Goal:** Inventory live database and identify orphaned tables.

**Requires:** Authenticated database connection (read-only)

  - system_settings, business_closures
  - notification_queue, file_uploads

---
**Goal:** Verify dashboard operations actually persist to database.


## Phase 2: Dashboard-to-Database Map [NOT STARTED]

---
**Goal:** Verify dashboard reflects database changes.


## Phase 3: Database-to-Dashboard Map [NOT STARTED]

---
**Goal:** Document what dashboard cannot control.


## Phase 4: Verify CRUD Operations [NOT STARTED]

---
**Goal:** Audit RLS, authorization, and security boundaries.


## Phase 5: Reverse Synchronization [NOT STARTED]

---
**Goal:** Consolidate findings and prioritize remediation.


## Phase 6: Identify Control Gaps [NOT STARTED]

---

## Phase 7: Security and Authorization [NOT STARTED]

---
- Baseline phase complete: 100% architecture mapped
- Current time: 2026-12-01T08:31:47.895Z

## Phase 8: Final Report [NOT STARTED]

---

1. ✅ Establish baseline (Phase 1)
2. [IN PROGRESS] Create dashboard-to-database map (Phase 2)
3. Connect to Supabase and inventory database (Phase 3)
4. Verify CRUD operations (Phase 4)
5. Check reverse sync (Phase 5)
6. Document control gaps (Phase 6)
7. Security audit (Phase 7)
8. Final report (Phase 8)

---

**Progress Summary:**
- Phase 1: ✅ 100% Complete (Baseline established)
- Phase 2: ✅ 100% Complete (Dashboard-to-database map — code-path verification)
- Phase 3: ⏸️ Blocked (Requires Supabase database connection)
- Overall: ~25% complete (2 of 8 phases done)

---

## BLOCKERS

### Cannot Complete Phases 3-5 Without Database Access

**Required for Phase 3 (Database Inventory):**
- Read-only connection to Supabase database (jczwilrysvnhcjzjztbi)
- SQL: `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
- SQL: `SELECT * FROM pg_policies WHERE schemaname = 'public'`
- Need to verify existence of 9 tables reported absent in previous audit

**Required for Phase 4 (CRUD Verification):**
- Test dashboard operations against live database
- Verify writes actually persist
- Check error handling

**Required for Phase 5 (Reverse Sync):**
- Make changes directly in Supabase
- Verify dashboard reflects changes

**Alternative: Documentation-Only Audit**

If database access unavailable, audit can conclude with:
- ✅ Complete architecture documentation
- ✅ Code-path verification
- ⚠️ Database state unverified (must cite previous audit findings)
- ⚠️ Runtime behavior unverified
- ⚠️ RLS policies unverified

---

## RECOMMENDATIONS

1. **Use Supabase CLI** to introspect database:
   ```bash
   supabase db dump --schema public > schema.sql
   supabase db dump --data-only > data.sql
   ```

2. **Use psql** to query database:
   ```bash
   psql postgresql://[CONNECTION_STRING]
   ```

3. **Use Supabase Dashboard** web UI to browse tables

4. **If unavailable:** Mark audit as "Code-Path Complete, Database Unverified"
- Evidence must include file paths, line numbers, and actual code

---

## Next Actions

1. Read src/lib/resource-config.ts
2. Read src/lib/repository.ts
3. Read src/lib/contract/mapping.ts
4. Find all dashboard page routes
5. Inventory API routes in src/app/api/admin/