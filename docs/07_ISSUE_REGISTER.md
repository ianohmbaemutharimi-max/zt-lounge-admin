# 07_ISSUE_REGISTER.md

Prioritized Findings with Evidence, Affected Files, Database Objects, Impact and Recommended Investigation

## Finding ID Format: ZT-SEC-### / ZT-CRD-### / ZT-ARCH-### / ZT-BIZ-###

### ZT-SEC-001 (High) — Leaked Password Protection Disabled
Severity: High | Type: Security configuration
Evidence: Supabase Advisors security scan returned WARN level for "Leaked Password Protection Disabled"
Database Object: Supabase Auth configuration (project jczwilrysvnhcjzjztbi)
Finding: Supabase Auth does not check passwords against HaveIBeenPwned.org for compromised password detection
Actual Behavior: Users can set passwords that appear in known breach databases
Expected Behavior: Compromised passwords should be rejected during signup/reset
Impact: Increased risk of account takeover via credential stuffing
Recommended Action: Enable leaked password protection in Supabase Auth settings

### ZT-SEC-002 (High) — Notifications Table Missing RLS Policies
Severity: High | Type: Security / RLS
Evidence: Supabase Advisors "RLS Enabled No Policy" finding count=6; migration comments confirm notifications table lacks RLS policy; GET /api/admin/[resource] applies profile_id scoping at application layer only
Database Object: public.notifications (RLS enabled, no policies)
Finding: notifications table has RLS enabled but zero RLS policies. Application-layer filtering (.eq("profile_id", auth.profile.id)) is the only access control
Actual Behavior: If application-layer scoping is bypassed, any authenticated user could read all notifications
Expected Behavior: RLS policies should enforce row-level access at the database level
Impact: Potential data exposure of other users' notifications
Recommended Action: Add RLS SELECT/INSERT/UPDATE policies on notifications table scoping to profile_id

### ZT-SEC-003 (Medium) — Service-Role Key Used in Integration Routes
Severity: Medium | Type: Security / Service-role exposure
Evidence: src/app/api/admin/gmail/connections/route.ts, google/connections/route.ts, oauth/callback/route.ts, sync/route.ts use getSupabaseAdmin() which bypasses RLS
File Paths: src/app/api/admin/gmail/*/route.ts, src/app/api/admin/google/*/route.ts
Finding: Service-role client used for Google/Gmail integration operations, bypassing RLS
Actual Behavior: Service-role key has full database access; any compromise of these routes grants full DB access
Expected Behavior: Service-role should be used minimally, with least-privilege operations
Impact: High blast radius if integration routes are compromised
Recommended Action: Audit all service-role usage; ensure routes validate input thoroughly

### ZT-SEC-004 (Medium) — Client-Side Authorization Assumption
Severity: Medium | Type: Architectural concern
Evidence: src/lib/auth/server.ts comments: "hiding a dashboard button is NOT authorization"
Finding: Documentation acknowledges the risk but requires verification that all UI-hidden features also have server-side enforcement
Actual Behavior: Some features may rely solely on client-side hiding
Expected Behavior: All authorization decisions must be server-side
Impact: Privilege escalation if client-side bypassed
Recommended Action: Verify every client-side hidden feature has corresponding server-side gate

### ZT-CRD-001 (Medium) — media_assets Limited Write Access
Severity: Medium | Type: CRUD gap
Evidence: src/lib/repository.ts WRITABLE_FIELDS for media_assets = ["alt_text", "category"] only
File Path: src/lib/repository.ts line 144
Finding: media_assets cannot have public_url, file_name, mime_type, file_size updated via admin API
Actual Behavior: Media asset metadata is largely read-only after creation
Expected Behavior: Admins may need to update media metadata
Impact: Limited media management capability
Recommended Action: Confirm if this is intentional design or a gap

### ZT-CRD-002 (Medium) — booking_history and booking_notes May Lack UI
Severity: Medium | Type: Missing dashboard interface
Evidence: booking_history and booking_notes have RESPONSE_ALLOWLISTS entries in repository.ts but no dedicated dashboard pages identified
File Path: src/lib/repository.ts lines 79-80
Finding: Tables exist with API support but may lack dashboard UI pages
Actual Behavior: API endpoints exist but UI may not expose them
Expected Behavior: Either UI pages exist or tables should be marked as API-only
Impact: Unused database functionality
Recommended Action: Confirm if UI pages exist for booking_history/booking_notes

### ZT-CRD-003 (Low) — No Hard Delete for Most Tables
Severity: Low | Type: Architectural concern
Evidence: Most content tables use is_active soft-delete pattern
Finding: Hard delete not available for most tables
Actual Behavior: Records are soft-deleted via is_active=false
Expected Behavior: Depends on business requirements for data retention
Impact: Data retention may not match compliance needs
Recommended Action: Confirm soft-delete convention is intentional

### ZT-ARCH-001 (Informational) — Contract Mapping Inconsistency
Severity: Informational | Type: Architectural concern
Evidence: src/lib/contract/mapping.ts — customers and services intentionally have NO field map
File Path: src/lib/contract/mapping.ts lines 40-64
Finding: Two major tables intentionally skip snake_case→camelCase mapping
Actual Behavior: customers and services use snake_case directly in API responses
Expected Behavior: Consistent mapping across all tables
Impact: Frontend must handle inconsistent field naming
Recommended Action: Document as intentional; ensure UI handles both conventions

### ZT-BIZ-001 (Informational) — Unused Database Tables
Severity: Informational | Type: Business decision required
Evidence: Database contains tables possibly without dashboard interface: cross_sell_items, trust_badges, page_features, branding, branding-assets, notification_queue, file_uploads
Finding: Several database tables may not have corresponding dashboard pages
Actual Behavior: Tables exist but dashboard may not manage them
Expected Behavior: Either dashboard interfaces needed or tables are for other systems
Impact: Unused database schema
Recommended Action: Search entire source tree before classifying as unused; confirm business purpose

### ZT-BIZ-002 (Informational) — membership-plans Super-Admin Only
Severity: Informational | Type: Business rule
Evidence: src/app/api/admin/[resource]/route.ts SUPER_ADMIN_RESOURCES includes membership-plans, membership-plan-benefits
File Path: src/app/api/admin/[resource]/route.ts lines 33-38
Finding: Membership plan management restricted to super_admin only
Actual Behavior: Regular admin users cannot manage membership plans
Expected Behavior: Business decision — may be intentional
Impact: Operational admins cannot manage membership offerings
Recommended Action: Confirm with product if this restriction is intentional

## Issue Summary by Severity
| Severity | Count |
|---|---|
| Critical | 0 |
| High | 2 |
| Medium | 4 |
| Low | 1 |
| Informational | 4 |

## Top 10 Issues Requiring Attention
1. ZT-SEC-001: Leaked password protection disabled (High)
2. ZT-SEC-002: Notifications table missing RLS policies (High)
3. ZT-SEC-003: Service-role key exposure in integration routes (Medium)
4. ZT-SEC-004: Client-side authorization assumption (Medium)
5. ZT-CRD-001: media_assets limited write access (Medium)
6. ZT-CRD-002: booking_history/booking_notes may lack UI (Medium)
7. ZT-CRD-003: No hard delete for most tables (Low)
8. ZT-ARCH-001: Contract mapping inconsistency (Informational)
9. ZT-BIZ-001: Unused database tables (Informational)
10. ZT-BIZ-002: membership-plans super-admin only (Informational)