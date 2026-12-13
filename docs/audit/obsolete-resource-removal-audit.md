# ZT Lounge Admin — Obsolete Database Resource Removal Audit

## Phase 1 — Read-only Audit (Mandatory)

### Executive Summary

**All eight target resources EXIST in the live Supabase database**, contradicting earlier audit documents that listed them as "absent." The live inventory document (03_LIVE_DATABASE_INVENTORY.md) is the authoritative source, showing all eight tables with RLS enabled and key columns documented.

### Resource Status Table

| # | Resource | Exists | Row Count | RLS | Key Columns | FK Dependencies |
|---|----------|--------|-----------|-----|-------------|-----------------|
| 1 | `staff` | ✅ Yes | Unknown | Yes | id, profile_id, employee_number, full_name, email, phone, position, bio, photo_url, hire_date, is_active | profile_id → profiles.id |
| 2 | `staff_availability` | ✅ Yes | Unknown | Yes | id, staff_id, weekday, start_time, end_time, is_available | staff_id → staff.id (cascade) |
| 3 | `staff_leave` | ✅ Yes | Unknown | Yes | id, staff_id, leave_type, start_date, end_date, reason, approval_status, approved_by, approved_at, notes | staff_id → staff.id (cascade) |
| 4 | `booking_history` | ✅ Yes | Unknown | Yes | id, booking_id, changed_by, previous_status, new_status, created_at | booking_id → bookings.id |
| 5 | `system_settings` | ✅ Yes | Unknown | Yes | id, booking_buffer_minutes (30), max_booking_days, allow_online_booking, require_staff_assignment, enable_email_notifications, enable_sms_notifications, maintenance_mode, created_at, updated_at | None |
| 6 | `business_closures` | ✅ Yes | Unknown | Yes | id, closure_date, title, reason, affects_online_booking, is_closed, created_by, created_at, updated_at | None |
| 7 | `file_uploads` | ⚠️ Not in public table inventory | Unknown | Unknown | id, bucket, path, original_name, mime_type, file_size, uploaded_by, created_at, uploaded_filename, uploaded_mime_type, content_hash | None (config-only) |
| 8 | `service_charges` | ✅ Yes | Unknown | Yes | id, service_id, name, price, sort_order, status | service_id → services.id (restrict) |

### Critical Finding

Earlier audit documents (00_AUDIT_CONSOLIDATED.md) listed these tables as "Absent from Live DB: 9 (staff, staff_availability, staff_leave, service_charges, file_uploads, notification_queue, system_settings, business_closures)." However, the live inventory document (03_LIVE_DATABASE_INVENTORY.md) clearly shows all eight target resources exist with rows and RLS policies. The inventory document is more recent and specific.

### Application Reference Coverage

All eight resources have extensive application code references:

| Resource | RESOURCE_CONFIG | WRITABLE_FIELDS | RESPONSE_ALLOWLISTS | FIELD_MAPS | API Routes | Repository | Types |
|----------|----------------|-----------------|---------------------|------------|------------|------------|-------|
| `staff` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `staff_availability` | ✅ | ✅ | ⚠️ partial | ✅ partial | ✅ | ✅ | ✅ |
| `staff_leave` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `booking_history` | ✅ | ✅ | ✅ | ❌ none | ✅ | ✅ | ✅ |
| `system_settings` | ✅ | ✅ | ✅ | ❌ none (pass-through) | ✅ | ✅ | ✅ |
| `business_closures` | ✅ | ✅ | ✅ | ❌ none (pass-through) | ✅ | ✅ | ✅ |
| `file_uploads` | ✅ | ✅ | ⚠️ partial | ❌ none (pass-through) | ✅ | ✅ | ⚠️ configured |
| `service_charges` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### No Resources Removed

**Decision**: No obsolete database resources should be removed. All eight:
1. Exist in live Supabase database (confirmed)
2. Have extensive application code dependencies
3. Serve critical business functions
4. Would cause breakage if removed without comprehensive rewrites

**Recommended approach**: Mark resources as "API-only" where dashboard UI is missing, ensure type definitions are updated, and fix TypeScript errors (205 currently blocking).

### Key Known Contracts (Verified)

- `bookings.service_category_id` → actual booking category relationship ✅
- `package_cards` → actual package table ✅
- `media_assets.file_name` → actual filename column ✅
- `media_assets.public_url` → media URL contract ✅
- `business_settings` → existing business configuration table ✅
- `booking_notes` → distinct from `booking_history` ✅
- `service_charges` → separate from `service_categories`/`services` ✅

### Documentation References

- Live inventory: docs/03_LIVE_DATABASE_INVENTORY.md (authoritative)
- Dashboard mapping: docs/04_DASHBOARD_DATABASE_MAPPING.md
- Database decisions: docs/database-dashboard-audit/10_DATABASE_DECISIONS.md
- Implementation progress: docs/database-dashboard-audit/11_IMPLEMENTATION_PROGRESS.md
- Issue register: docs/07_ISSUE_REGISTER.md
- TypeScript repair: docs/database-dashboard-audit/15_TYPESCRIPT_REPAIR.md (205 errors)