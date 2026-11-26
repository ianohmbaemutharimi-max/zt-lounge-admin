# 05_SECURITY_AUDIT.md

Authentication, Authorization, RLS, RPC and Storage Findings

## Authentication Flow

1. User authenticates via Supabase Auth (email/password or OAuth)
2. Session cookie stored in browser
3. Server-side: getServerSession() → supabase.auth.getUser() → profiles table JOIN
4. Role resolved from profiles.role_id → roles table
5. Session cached per request via WeakMap

## Authorization Architecture

### Role Hierarchy
- super_admin: full access (membership plans, roles, profiles)
- admin: operational access (most resources)
- No "manager" role observed in ADMIN_ROLES or CONTENT_MANAGER_ROLES

### Auth Wrappers
- withAdminAuth: super_admin or admin
- withContentManagerAuth: super_admin or admin
- withSuperAdminAuth: super_admin only

### Layout-Level Protection
- src/app/dashboard/layout.tsx calls requireAdmin()
- Redirects to /login if not authorized

## RLS Policies

All public tables have RLS enabled. Policy pattern:
- PUBLIC read: SELECT where is_active = true (roles: anon, authenticated)
- Authenticated read: via is_admin_or_above() (roles: authenticated)
- Authenticated write: via is_admin_or_above() (roles: authenticated)
- DELETE: via is_super_admin() (roles: authenticated, public)

### Security-definer Functions
- private.is_super_admin() — checks if current user is super_admin
- private.is_admin_or_above() — checks if current user is admin or above

## RLS Policy Deficiency

Supabase Advisors reports 6 tables with RLS enabled but NO policies:
1. archive_service_cards_20261116.service_charges
2. archive_service_cards_20261116.services
3. private.booking_attempts
4. zt_backup.media_repair_log
5. zt_backup.media_separation_plan_20261102
6. zt_backup.pricing_packages_retired

These are in archive/backup schemas and may not be directly accessed by dashboard.

## Security Concerns

### Leaked Password Protection Disabled
Supabase Advisor WARN: Leaked password protection is disabled (HaveIBeenPwned check not enforced)

### Notifications RLS Gap
Per migration notes: notifications table has NO RLS policy. Application-layer scoping via profile_id in GET /api/admin/[resource] is the only protection.

### Service-Role Key Exposure Risk
- getSupabaseAdmin() used in Google/Gmail integration routes
- Service-role key bypasses RLS — must be server-side only
- Routes using it: gmail/connections, gmail/oauth/callback, gmail/sync, google/connections

### Client-Side Authorization
"Hiding a dashboard button is NOT authorization" — server-side gates enforced in API routes

## Storage Access Policies

Storage buckets exist but policies not fully inspected via read-only queries.
Media assets stored via Supabase Storage with media_assets table tracking metadata.