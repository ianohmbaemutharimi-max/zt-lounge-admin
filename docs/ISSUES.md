# ZT Lounge Admin — Issues

**Date:** 2026-12-12  
**Auditor:** AI Assistant (Cline)  
**Severity scale:** blocker, high, medium, low

---

## ADMINISTRATION SYSTEM AUDIT FINDINGS

### NEW ISSUES FROM ADMINISTRATION AUDIT

## ISSUE-011: Activity Log UI Missing

**Severity:** High  
**Location:** src/app/dashboard/activity-logs (missing)  
**Description:** Database table and audit logging system exist, but no UI screen to view activity logs. Cannot see audit trail of system changes.

**How to reproduce:** Try to access activity logs in admin dashboard — no route exists.

**Suggested fix:** Create dedicated activity log viewer with filtering (user, table, action, date) and pagination.

## ISSUE-012: Delete Request Workflow Missing

**Severity:** High  
**Location:** src/app/dashboard/team, src/app/api/admin/delete-requests (missing)  
**Description:** Database functions `request_delete` and `confirm_delete` exist, but no UI or API endpoints for delete workflow. Users cannot request deletion, admins cannot review/approve.

**How to reproduce:** No "Request Delete" button in team management, no delete approval interface.

**Suggested fix:** Implement complete delete workflow UI with impact analysis and confirmation steps.

## ISSUE-013: Password Protection Disabled

**Severity:** High  
**Location:** Supabase Auth configuration  
**Description:** Leaked password protection is OFF in Supabase Auth configuration. If user passwords are leaked in breaches, they remain vulnerable.

**How to reproduce:** Check Supabase Auth settings — leaked password protection disabled.

**Suggested fix:** Enable leaked password protection in Supabase Auth configuration.

## ISSUE-014: Session Persistence After Deactivation

**Severity:** Medium  
**Location:** src/app/dashboard/team/page.tsx  
**Description:** Deactivated users keep their active sessions until tokens expire. They can still access the system until then.

**How to reproduce:** Deactivate a user — they can still access the app until session expires.

**Suggested fix:** Immediately revoke all sessions when user is deactivated.

## ISSUE-015: No Rate Limiting on Authentication

**Severity:** Medium  
**Location:** src/app/login/page.tsx  
**Description:** No rate limiting on login attempts. Brute force attacks are possible.

**How to reproduce:** Attempt multiple rapid login attempts — no rate limiting.

**Suggested fix:** Implement rate limiting on authentication endpoints.

---

## ISSUE-001: Direct Supabase Calls from Browser UI (Security Bypass)

**Severity:** High  
**Location:** src/features/content/content-manager.tsx lines 33-55  
**Description:** Content Manager calls getSupabaseBrowser() directly from client to SELECT/INSERT/UPDATE/DELETE on page_sections, room_layouts, trust_badges, cross_sell_items. These tables are NOT in ADMIN_RESOURCES (src/lib/validation/admin.ts lines 6-34) or RESOURCE_CONFIG (src/lib/resource-config.ts lines 1-135). No server-side role check, no validation, no audit logging. Browser client uses anon key with RLS only.

**How to reproduce:** Open Content Manager page — browser directly queries Supabase with no server intermediary.

**Suggested fix:** Route through /api/admin/[resource] API route with withContentManagerAuth or withAdminAuth. Add tables to ADMIN_RESOURCES and RESOURCE_CONFIG if they exist, or remove the feature if they don't.

## ISSUE-002: BLUEPRINT.md Missing

**Severity:** Medium  
**Location:** docs/BLUEPRINT.md (expected, not found)  
**Description:** Target design document referenced in audit instructions does not exist anywhere in repository. Searched zt-lounge-admin and zt-lounge-web recursively — no BLUEPRINT.md found.

**How to reproduce:** Look for docs/BLUEPRINT.md — it does not exist.

**Suggested fix:** Create docs/BLUEPRINT.md as the target design reference.

## ISSUE-003: Missing Audit Scripts

**Severity:** Medium  
**Location:** package.json lines 10-13, scripts/ directory  
**Description:** package.json defines audit:phase1, audit:phase1.1, audit:phase1.2, verify:booking-contract scripts referencing .mjs files in scripts/. But scripts/ only contains monitor-progress.bat. The .mjs files do not exist.

**How to reproduce:** Run npm run audit:phase1 — will fail with file not found.

**Suggested fix:** Create the missing .mjs scripts or remove the script entries from package.json.

## ISSUE-004: No DELETE Endpoint for Profiles

**Severity:** Low  
**Location:** src/app/api/admin/profiles/route.ts  
**Description:** Profiles API route implements GET and POST only. No PATCH or DELETE handler. README documents "Delete member — DELETE /api/admin/profiles/[id] — Soft-delete, super_admin only" but it is not implemented.

**How to reproduce:** Attempt DELETE request to /api/admin/profiles/[id] — route does not exist.

**Suggested fix:** Implement PATCH and DELETE handlers for profiles, or update README.

## ISSUE-005: Real Keys in .env.local

**Severity:** Low  
**Location:** .env.local lines 20-24  
**Description:** .env.local contains the REAL Supabase anon key (line 21) and service role key (line 24). While .env* is gitignored (.gitignore line 9), any developer with access to the file can see production credentials.

**How to reproduce:** Read .env.local — contains real keys.

**Suggested fix:** Expected for local development. Ensure .env.local is never committed. Already handled by .gitignore.

## ISSUE-006: content_manager Role May Not Exist in DB

**Severity:** Medium  
**Location:** src/lib/auth/server.ts lines 23-26  
**Description:** Code defines ALL_ROLES = ["super_admin", "admin", "content_manager"] and withContentManagerAuth. KNOWN DATABASE FACTS state roles are: super_admin, admin, content_manager. Need to verify roles table actually contains content_manager. If not, content_manager users cannot log in.

**How to reproduce:** Query roles table in database.

**Suggested fix:** Verify roles table contains content_manager row. If missing, insert via migration.

## ISSUE-007: gallery_teasers Table Unconfirmed

**Severity:** Low  
**Location:** KNOWN DATABASE FACTS (task instructions)  
**Description:** gallery_teasers is referenced in KNOWN DATABASE FACTS but not found in any of 58 migrations reviewed. May exist in production but not in migration history.

**How to reproduce:** Query information_schema for gallery_teasers table.

**Suggested fix:** Check if table exists in live Supabase database.

## ISSUE-008: create_card RPC Missing

**Severity:** Low  
**Location:** KNOWN DATABASE FACTS (task instructions)  
**Description:** create_card RPC does not exist yet. Any feature relying on card creation via RPC will fail.

**How to reproduce:** Attempt to call create_card via Supabase RPC — function does not exist.

**Suggested fix:** Implement create_card RPC or identify which features depend on it.

## ISSUE-009: README Describes Unimplemented Features

**Severity:** Low  
**Location:** README.md lines 15-24  
**Description:** README documents features that may not be implemented: DELETE /api/admin/profiles/[id], invitation email sending, role-based access at API and UI levels. Need to verify each claim.

**How to reproduce:** Compare README claims against actual code.

**Suggested fix:** Update README to match actual implementation or implement missing features.

## ISSUE-010: No Automated Tests for Write Operations

**Severity:** Medium  
**Location:** tests/e2e/ directory  
**Description:** E2E tests exist for login, invite creation/acceptance, member management (per README). However, per STATUS LEVELS rules, no write operations (create, edit, delete) have been verified against a database. Level 3+ cannot be claimed.

**How to reproduce:** Run npm run test:e2e — requires database access which is read-only for this audit.

**Suggested fix:** Run E2E tests against a local or branch database to verify write operations.