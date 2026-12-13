# ZT Lounge Admin — Missing Dashboard Capabilities

## Overview

This report identifies database functionality not exposed in the dashboard, and dashboard features with no valid database implementation. All findings are based on the live Supabase database schema and the application source code.

## Database Functionality Not Exposed in Dashboard

### 1. booking_services Table

- **Status:** Missing table entirely (MISMATCH-007)
- **Referenced in:** `src/lib/validation/admin.ts` ADMIN_RESOURCES, repository.ts WRITABLE_FIELDS
- **Impact:** CRUD operations for booking services are completely non-functional
- **Database contract:** Table has no equivalent; nearest concept is `service_categories` linked to `bookings` via `service_category_id`

### 2. customer_memberships Table

- **Status:** Missing table entirely (MISMATCH-005)
- **Referenced in:** `MembershipHandler` (entire file), repository.ts WRITABLE_FIELDS, resource-config.ts, validation/admin.ts ADMIN_RESOURCES
- **Impact:** All membership CRUD operations fail at runtime
- **Database contract:** Should link `customers.id` → `member_number` (via DB sequence) and `plan_id` → `membership_plans.id`; annual period, price snapshots

### 3. Staff/Team Management

- **Status:** Tables `staff`, `staff_availability`, `staff_leave` are absent (MISMATCH-006)
- **Referenced in:** repository.ts WRITABLE_FIELDS, resource-config.ts, validation/admin.ts ADMIN_RESOURCES
- **Impact:** Staff roster, availability scheduling, and leave management are non-functional
- **Database contract:** Should track: employee numbers, positions, bio, photo_url, hire_date, is_active; availability by weekday; leave types and approval status

### 4. Service Charges

- **Status:** Missing table entirely (MISMATCH-007)
- **Referenced in:** repository.ts WRITABLE_FIELDS, resource-config.ts lines 141-145, validation/admin.ts DEDICATED_ROUTE_ONLY_RESOURCES
- **Impact:** Service charge/pricing management is non-functional
- **Database contract:** Should track: name, description, price, unit, status, is_active, sort_order

### 5. System Settings

- **Status:** Table absent (MISMATCH-023)
- **Referenced in:** repository.ts WRITABLE_FIELDS, RESPONSE_ALLOWLISTS, validation/admin.ts ADMIN_RESOURCES
- **Impact:** Global configuration (booking buffer, max booking days, online booking enable/disable, maintenance mode, notification settings) is not manageable via dashboard
- **Database contract:** Should track: booking_buffer_minutes, max_booking_days, allow_online_booking, require_staff_assignment, enable_email_notifications, enable_sms_notifications, maintenance_mode

### 6. Business Closures

- **Status:** Table absent (MISMATCH-023)
- **Referenced in:** repository.ts WRITABLE_FIELDS, RESPONSE_ALLOWLISTS, validation/admin.ts ADMIN_RESOURCES
- **Impact:** Cannot record closure dates, reasons, or online booking affects
- **Database contract:** Should track: closure_date, title, reason, affects_online_booking, is_closed

### 7. Notification Queue

- **Status:** Table absent (MISMATCH-023)
- **Referenced in:** repository.ts WRITABLE_FIELDS
- **Impact:** Cannot schedule or track notification delivery
- **Database contract:** Should track: booking_id, customer_id, profile_id, notification_type, recipient, subject, message, scheduled_at, sent_at, retry_count, status, error_message

### 8. File Uploads

- **Status:** Table absent (MISMATCH-023)
- **Referenced in:** repository.ts WRITABLE_FIELDS, validation/admin.ts ADMIN_RESOURCES

## Read-Only Database Capabilities

The following database tables/capabilities exist but have NO CRUD operations in the dashboard (read-only):

| Table | Exposed Read Operations | Read-Only Justification |
|-------|----------------------|------------------------|
| activity_logs | SELECT via API with RLS | Audit trail; no writes permitted |
| booking_customer_reconciliation_audit | SELECT via API with RLS | Audit trail; no writes permitted |
| trust_badges | SELECT with RLS (public read based on is_active) | Read-only for public; admin delete via RLS |
| page_sections | SELECT via API | Read CMS content |
| room_layouts | SELECT (not exposed in UI) | DB exists but no dashboard management |
| media_assets_view | VIEW (read-only) | Media assets view for reads |
| gallery_page_view | VIEW (read-only) | Gallery view for reads |


## Summary: Classification of Database Capabilities

| Classification | Count | Examples |
|---------------|-------|---------|
| Fully implemented | 8 | Bookings CRUD (with gaps), Services read, Website pages CRUD (with gaps), Promotions read, Nav cards read, Info cards read, FAQs read |
| Partially implemented | 19 | Memberships (table missing), Service categories (no TS type), Packages (missing columns), Website pages (wrong WRITABLE_FIELDS), Media library (no TS type, few writable fields), Page sections (no TS type), Testimonials (no TS type), Branding (no TS type), SEO (no TS type), Notifications (read-only with gaps), Contact messages (no TS type), Invitations (partial), Trust badges (partial), Room layouts (not exposed), Page features (exists but unused) |
| Read-only | 7 | Activity logs, booking audit, trust badges (public), page sections (select), room layouts (select), media assets view, gallery page view |
| Missing UI | 15 | Membership CRUD (table absent), Service charges (table absent), System settings (table absent), Business closures (table absent), Notification queue (table absent), File uploads (table absent), Staff management (tables absent), Service charges pricing, Global configuration, Membership analytics, Customer source tracking (partial), Page features UI, Trust badges full management, Room layouts management |
| Missing database | 9 | customer_memberships, staff, staff_availability, staff_leave, service_charges, system_settings, business_closures, notification_queue, file_uploads |

**Total: 58 dashboard capabilities assessed**
- Fully implemented: 8 (14%)
- Partially implemented: 19 (33%)
- Read-only: 7 (12%)
- Missing UI: 15 (26%)
- Missing database: 9 (15%)

No dashboard capabilities are 100% complete. The largest gap categories are missing database tables (9) and missing UI for partially implemented features (15).