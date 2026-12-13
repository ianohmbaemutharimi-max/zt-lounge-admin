# ZT Lounge Admin — Security and RBAC Audit

## Authentication and Authorization Flow

### Two Separate `getSupabaseAdmin()` Definitions

- **Severity:** High
- **Module:** Auth/Supabase Client
- **Issue:** Two separate `getSupabaseAdmin()` functions exist at:
  - `src/lib/supabase/server.ts` line 78
  - `src/lib/supabase/admin.ts` line 4
- **Impact:** Potential confusion about which client to use; service-role key could be imported into client code by mistake
- **Evidence:** Both files define `getSupabaseAdmin()` with same signature
- **Status:** Confirmed

### Role-Based Access Control

- `ADMIN_ROLES = ["super_admin", "admin"]` (content managers have same roles as admins)
- `CONTENT_MANAGER_ROLES = ["super_admin", "admin"]` (identical to ADMIN_ROLES)
- `requireSuperAdmin()` delegates to `requireAdmin(req, ["super_admin"])`
- `withSuperAdminAuth()` checks `result.session.user.role !== "super_admin"` directly
- `withAdminAuth()` calls `requireAdmin(req)` 
- `withContentManagerAuth()` calls `requireAdmin(req, CONTENT_MANAGER_ROLES)`

---

## RLS Policies Verification

Most tables have RLS enabled following this pattern:
- `*_select_admins` / `*_insert_admins` / `*_update_admins` / `*_delete_super_admin`: roles = `{authenticated}`, qual = `(SELECT private.is_admin_or_above())` or `(SELECT private.is_super_admin())`
- `*_public_read`: roles = `{anon, authenticated}`, qual = `(is_active IS TRUE)` or `(is_active = true)`
- `*_delete_super_admin_only`: roles = `{public}`, qual = `(SELECT private.is_super_admin())`

Two policy variants exist per operation — one for `{authenticated}` and one for `{public}`. The `{public}` variants appear to be defensive duplicates.

### Confirmed RLS Policies (selected tables)

- activity_logs: 3 policies (delete super admin, select super admin, etc.)
- booking_customer_reconciliation_audit: service_role select, super admin delete
- booking_notes: insert/update/select for admins, delete for super admin
- business_settings: public read active, super admin delete
- customers: public read active, super admin delete
- profiles: public read active, super admin delete
- services: public read active, super admin delete
- website_pages: public read active, super admin delete
- testimonials: public read based on is_active
- promotions: public read active
- media_assets: public read based on is_active
- page_sections: public read active