# Dashboard ↔ Supabase Integration Audit — PHASE 2: DASHBOARD-TO-DATABASE MAP

**Audit Date:** 2026-12-01  
**Status:** Code-Path Verification  
**Evidence Type:** Source code analysis, file paths, line numbers

---

## OVERVIEW

This document traces each dashboard feature to its complete operation chain:
- Dashboard UI Component
- API Endpoint
- Authorization Gate
- Repository Method / Handler
- Database Table
- Verified Operations

**Verification Level:** Code-path only. Runtime database verification in Phase 4.

---

## CORE FEATURES MAP

### 1. BOOKINGS

**Dashboard Route:** `/dashboard/bookings`  
**UI Component:** `src/features/bookings/bookings-view.tsx`  
**Database Tables:** `bookings`, `customers`, `service_categories`, `profiles`, `booking_notes`, `booking_history`

#### Operations Chain:

**LIST Bookings:**
- UI: `api.list("bookings")` (line 73)
- API: `GET /api/admin/bookings` → Generic `[resource]/route.ts`
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("bookings")`
- Enhancement: `enrichBookingsWithCustomerIdentity()` (repository.ts:381-414)
- DB Query: `SELECT * FROM bookings` + enrichment via `customers` join
- Contract: snake_case → camelCase (mapping.ts:15-39)
- **VERIFIED:** ✅ Code path exists

**CREATE Booking:**
- UI: `api.create("bookings", data)` (bookings-view.tsx)
- API: `POST /api/admin/bookings` → Generic `[resource]/route.ts:227-240`
- Auth: `withAdminAuth`
- Handler: `BookingHandler.create()` (booking-handler.ts:28-42)
- RPC: `admin_booking()` (booking-handler.ts:73-87)
- DB: `SELECT private.admin_booking(...)` → Inserts to `bookings`
- Server-generated: `booking_number` (never client-supplied)
- **VERIFIED:** ✅ Code path uses RPC, not direct insert

**UPDATE Booking:**
- UI: Status via `api.setBookingStatus(id, status)` (bookings-view.tsx:94)
- API: `PATCH /api/admin/bookings/[id]/status` (bookings/[id]/status/route.ts:35)
- Auth: `withContentManagerAuth`
- Handler: `BookingHandler.updateStatus()` (booking-handler.ts)
- DB: Updates `bookings.status` with state machine validation
- **VERIFIED:** ✅ Dedicated status route exists

**CONFIRM Booking:**
- API: `POST /api/admin/bookings/[id]/confirm` (bookings/[id]/confirm/route.ts:28)
- Auth: `withContentManagerAuth`
- Handler: `BookingHandler.confirm()` (booking-handler.ts:98)
- RPC: `confirm_booking()` — Atomically creates/links customer
- DB: Updates `bookings.status`, creates/links `customers` record
- **VERIFIED:** ✅ Uses canonical RPC

**DELETE Booking:**
- Not implemented (soft delete via status only)

**Authorization:** Admin or above  
**RLS Status:** To be verified in Phase 3

---

### 2. CUSTOMERS

**Dashboard Route:** `/dashboard/customers`  
**UI Component:** `src/features/customers/customers-view.tsx`  
**Database Tables:** `customers`, `bookings`, `customer_memberships`, `membership_plans`

#### Operations Chain:

**LIST Customers:**
- UI: `api.list("customers", { limit: 100, orderBy: "created_at", ascending: false })` (line 39)
- API: `GET /api/admin/customers` → Generic route
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("customers")`
- Enhancement: `totalVisits` calculation from `bookings` (admin/[resource]/route.ts:143-165)
- DB Query: `SELECT * FROM customers` + bookings aggregation
- Contract: **NO mapping** — intentionally snake_case (mapping.ts:40-58)
- **VERIFIED:** ✅ Code path exists, NO camelCase conversion

**CREATE Customer:**
- UI: `api.create("customers", payload)` (customers-view.tsx:59)
- API: `POST /api/admin/customers` → Generic route
- Auth: `withAdminAuth`
- Repo: `Repository.create("customers", sanitizedPayload)`
- DB: `INSERT INTO customers` (direct, not via RPC)
- Writable Fields: `full_name`, `phone`, `email`, `is_active` (repository.ts:118)
- **VERIFIED:** ✅ Generic create

**UPDATE Customer:**
- UI: `api.update("customers", id, payload)` (customers-view.tsx:59)
- API: `PATCH /api/admin/customers/[id]` → Generic route
- Auth: `withAdminAuth`
- Repo: `Repository.update("customers", id, sanitizedPayload)`
- DB: `UPDATE customers SET ... WHERE id = ?`
- **VERIFIED:** ✅ Generic update

**DELETE Customer:**
- Not exposed in UI
- Generic route supports it but UI doesn't call it

**Authorization:** Admin or above  
**RLS Status:** To be verified in Phase 3

---

### 3. SERVICES

**Dashboard Route:** `/dashboard/services`  
**UI Component:** `src/features/content/catalog-manager.tsx` (unified catalog)  
**Database Tables:** `services`, `service_categories`, `media_assets`, `website_pages`

#### Operations Chain:

**LIST Services:**
- UI: Catalog manager loads services
- API: `GET /api/admin/services?page_id=...` → Generic route with page scope
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("services")` with page_id filter
- Contract: **NO mapping** — intentionally snake_case (mapping.ts:59-64)
- **VERIFIED:** ✅ Page-scoped resource

**CREATE Service:**
- API: `POST /api/admin/services` with page_id
- Auth: `withAdminAuth`
- Repo: `Repository.create("services", payload)` with page_id from context
- DB: `INSERT INTO services`
- Writable Fields: Extensive list (repository.ts:105)
- Canonical media: `media_id` (writable), `image_url` (read-only legacy)
- **VERIFIED:** ✅ Canonical media migration applied

**UPDATE Service:**
- API: `PATCH /api/admin/services/[id]`
- Writable: `is_active`, `category_id`, `media_id`, etc.
- **VERIFIED:** ✅ Generic update with canonical fields

**DELETE Service:**
- Generic route supports DELETE
- Soft delete via `is_active = false` preferred

**Authorization:** Admin or above  
**Page Scope:** Required (`page_id` filter enforced)

---

### 4. MEMBERSHIP PLANS

**Dashboard Route:** `/dashboard/memberships`  
**UI Component:** Part of memberships page  
**Database Tables:** `membership_plans`, `membership_plan_benefits`

#### Operations Chain:

**LIST Plans:**
- API: `GET /api/admin/membership-plans`
- Auth: `withSuperAdminAuth` (super_admin only)
- Repo: `Repository.findAll("membership-plans")`
- **VERIFIED:** ✅ Super-admin gated

**CREATE Plan:**
- API: `POST /api/admin/membership-plans`
- Auth: `withSuperAdminAuth`
- Repo: `Repository.create("membership-plans", payload)`
- Writable Fields: `name`, `slug`, `description`, `annual_price`, `registration_fee`, `media_id`, etc.
- **VERIFIED:** ✅ Super-admin gated

**UPDATE Plan:**
- API: `PATCH /api/admin/membership-plans/[id]`
- Auth: `withSuperAdminAuth`
- **VERIFIED:** ✅ Super-admin gated

**DELETE Plan:**
- Generic route supports DELETE
- Auth: `withSuperAdminAuth`

**Authorization:** Super-admin ONLY  
**Business Rule:** Product catalog management restricted to system owner

---

### 5. CUSTOMER MEMBERSHIPS

**Dashboard Route:** `/dashboard/memberships` (or inline in `/dashboard/customers`)  
**UI Component:** `src/features/customers/customers-view.tsx` (lines 95-99)  
**Database Table:** `customer_memberships` (VERIFY: reported absent in previous audit)

#### Operations Chain:

**LIST Memberships:**
- UI: `api.list("customer-memberships")` (customers-view.tsx:45)
- API: `GET /api/admin/customer-memberships`
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("customer-memberships")`
- **CODE PATH:** ✅ Exists
- **TABLE EXISTENCE:** ⚠️ To verify in Phase 3

**CREATE Membership (Assign):**
- UI: `api.create("customer-memberships", { customer_id, plan_id })` (customers-view.tsx:97)
- API: `POST /api/admin/customer-memberships` → Generic route
- Handler: `MembershipHandler.create()` (membership-handler.ts:81-182)
- Server-side: Generates `member_number`, `registered_at`, `expires_at`, price snapshots
- DB: `INSERT INTO customer_memberships` with server-derived fields
- **CODE PATH:** ✅ Specialized handler
- **TABLE EXISTENCE:** ⚠️ Previous audit reported table absent

**UPDATE Membership:**
- API: `PATCH /api/admin/customer-memberships/[id]`
- Handler: `MembershipHandler.update()` (membership-handler.ts)
- Allowed: `status` transitions (via state machine), `notes`
- Forbidden: `customer_id`, `plan_id` (immutable)
- **CODE PATH:** ✅ Status-only updates

**RENEW Membership:**
- UI: `postMembershipAction(id, "renew")` (customers-view.tsx:83)
- API: `POST /api/admin/customer-memberships/[id]/renew` (customer-memberships/[id]/renew/route.ts:27)
- Handler: `MembershipHandler.renew()`
- Action: Extends `expires_at` by one year, updates price snapshots
- **CODE PATH:** ✅ Dedicated lifecycle route

**CANCEL Membership:**
- UI: `postMembershipAction(id, "cancel")` (customers-view.tsx:83)
- API: `POST /api/admin/customer-memberships/[id]/cancel` (customer-memberships/[id]/cancel/route.ts:26)
- Handler: `MembershipHandler.cancel()`
- Action: Sets `status = "cancelled"` (terminal state)
- **CODE PATH:** ✅ Dedicated lifecycle route

**Authorization:** Admin or above  
**Critical Note:** Previous audit (CRIT-02) reported `customer_memberships` table does not exist in database. Extensive code exists but may fail at runtime. **MUST VERIFY IN PHASE 3.**

---

### 6. GALLERY

**Dashboard Route:** `/dashboard/gallery`  
**UI Component:** `src/features/gallery/gallery-view.tsx`  
**Database Tables:** `gallery`, `media_assets`, `website_pages`

#### Operations Chain:

**LIST Gallery Items:**
- API: `GET /api/admin/gallery?page_id=...`
- Auth: `withContentManagerAuth`
- Repo: `Repository.findAll("gallery")`
- Page-scoped: Requires `page_id` filter
- **VERIFIED:** ✅ Content manager access, page-scoped

**CREATE Gallery Item:**
- API: `POST /api/admin/gallery`
- Auth: `withContentManagerAuth`
- Writable: `title`, `description`, `media_id`, `category`, `alt_text`, `display_order`, etc.
- Canonical media: `media_id` only (no legacy `image_url`)
- **VERIFIED:** ✅ Canonical media field

**UPDATE Gallery Item:**
- API: `PATCH /api/admin/gallery/[id]`
- Auth: `withContentManagerAuth`
- **VERIFIED:** ✅ Generic update

**DELETE Gallery Item:**
- Generic route supports DELETE
- Auth: `withContentManagerAuth`

**Authorization:** Content manager (admin or super_admin)  
**Page Scope:** Required

---

### 7. MEDIA ASSETS

**Dashboard Route:** `/dashboard/media`  
**UI Component:** `src/features/media/media-library-view.tsx`  
**Database Table:** `media_assets`

#### Operations Chain:

**LIST Media:**
- API: `GET /api/admin/media_assets` (dedicated route: media_assets/route.ts)
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("media_assets")`
- **VERIFIED:** ✅ Dedicated route exists

**UPLOAD Media:**
- API: `POST /api/admin/upload` (upload/route.ts)
- Auth: Mixed — `getSupabaseServer()` (anon) for auth check, `getSupabaseAdmin()` (service-role) for upload
- Storage: Supabase Storage bucket
- DB: `INSERT INTO media_assets` (file metadata)
- **SECURITY NOTE:** Mixed auth pattern (audit finding AUDIT-010)
- **VERIFIED:** ✅ Upload route exists

**UPDATE Media (Metadata):**
- API: `PATCH /api/admin/media_assets/[id]` (media_assets/[id]/route.ts)
- Auth: `withAdminAuth`
- Writable Fields: **ONLY** `alt_text` and `category` (repository.ts:138)
- Read-only: `public_url`, `file_name`, `mime_type`, `file_size`, `width`, `height`
- **VERIFIED:** ⚠️ Limited write access (previous finding ZT-CRD-001)

**REPLACE Media (File):**
- API: `POST /api/admin/media_assets/[id]/replace` (media_assets/[id]/replace/route.ts)
- Auth: `withAdminAuth`
- Action: Replaces file in storage, updates metadata
- **VERIFIED:** ✅ Dedicated replace route

**DELETE Media:**
- API: `DELETE /api/admin/media_assets/[id]`
- Auth: `withAdminAuth`
- Action: Soft delete (`is_active = false`) or hard delete
- **VERIFIED:** ✅ Generic DELETE supported

**Authorization:** Admin or above  
**Write Restriction:** Metadata updates limited to alt_text and category only

---

### 8. NOTIFICATIONS

**Dashboard Route:** `/dashboard/notifications`  
**Database Table:** `notifications`

#### Operations Chain:

**LIST Notifications:**
- API: `GET /api/admin/notifications` (notifications/route.ts, dedicated)
- Auth: `withAdminAuth`
- Scoping: `profile_id = auth.profile.id` (server-enforced)
- Repo: Custom query, not generic route
- **VERIFIED:** ✅ Owner-scoped (dedicated route)
- **SECURITY NOTE:** Generic route also has owner filter but was inside loop (audit finding AUDIT-003, partially fixed)

**MARK AS READ:**
- API: `POST /api/admin/notifications/mark-read-by-entity` (notifications/mark-read-by-entity/route.ts)
- Auth: `withAdminAuth`
- Scoping: Owner check enforced
- **VERIFIED:** ✅ Dedicated action

**MARK ALL READ:**
- API: `POST /api/admin/notifications/mark-all-read` (notifications/mark-all-read/route.ts)
- Auth: `withAdminAuth`
- **VERIFIED:** ✅ Dedicated action

**CREATE Notification:**
- Generic route: `POST /api/admin/notifications`
- Security: `profile_id` is server-set from `auth.profile.id` (admin/[resource]/route.ts:219)
- Client cannot spoof `profile_id`
- **VERIFIED:** ✅ Owner injection enforced

**UPDATE Notification:**
- API: `PATCH /api/admin/notifications/[id]`
- Security: Owner check at lines 372, 611 (admin/[resource]/[id]/route.ts)
- **VERIFIED:** ✅ Owner-scoped updates

**DELETE Notification:**
- API: `DELETE /api/admin/notifications/[id]`
- Security: Owner check at line 611
- **VERIFIED:** ✅ Owner-scoped deletes

**Authorization:** Admin or above, owner-scoped  
**RLS Status:** ⚠️ Previous audit reported "RLS enabled but zero policies" (ZT-SEC-002). Migration 20261009_070000 added owner-scoped RLS. **VERIFY IN PHASE 3.**

---

### 9. TEAM MANAGEMENT

**Dashboard Route:** `/dashboard/members`  
**Database Tables:** `profiles`, `roles`, `invitations`

#### Operations Chain:

**LIST Team Members:**
- API: `GET /api/admin/profiles` (profiles/route.ts)
- Auth: `withSuperAdminAuth`
- Repo: Custom query with role join
- **VERIFIED:** ✅ Super-admin only

**UPDATE Team Member:**
- API: `PATCH /api/admin/profiles/[id]` (profiles/[id]/route.ts)
- Auth: `withSuperAdminAuth`
- Self-action prevention: Cannot modify own profile
- Writable: `full_name`, `phone`, `avatar_url`, `is_active`
- **VERIFIED:** ✅ Super-admin only, self-protection

**DELETE Team Member:**
- API: `DELETE /api/admin/profiles/[id]`
- Auth: `withSuperAdminAuth`
- Self-action prevention: Cannot delete own account
- Cascade: Deletes auth.users record
- **VERIFIED:** ✅ Super-admin only, self-protection

**CREATE Team Invitation:**
- API: `POST /api/admin/team-invitations` (team-invitations/route.ts)
- Auth: `withSuperAdminAuth`
- Action: Creates invitation token, sends email
- RBAC: super_admin can invite admin; admin cannot invite anyone
- **VERIFIED:** ✅ Super-admin only

**Authorization:** Super-admin ONLY  
**Business Rule:** Only system owner can manage team structure

---

### 10. PROMOTIONS

**Dashboard Route:** `/dashboard/promotions`  
**Database Table:** `promotions`

#### Operations Chain:

**LIST Promotions:**
- API: `GET /api/admin/promotions?page_id=...`
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("promotions")`
- Page-scoped: Requires `page_id`
- **VERIFIED:** ✅ Page-scoped resource

**CREATE Promotion:**
- API: `POST /api/admin/promotions`
- Writable: `title`, `description`, `discount_percent`, `start_date`, `end_date`, `media_id`, etc.
- Canonical media: `media_id` (no legacy image_url)
- Date validation: CHECK constraint (start_date <= end_date)
- **VERIFIED:** ✅ Canonical media, date constraint

**UPDATE Promotion:**
- API: `PATCH /api/admin/promotions/[id]`
- **VERIFIED:** ✅ Generic update

**DELETE Promotion:**
- Generic route supports DELETE
- Soft delete via `is_active = false` preferred

**Authorization:** Admin or above  
**Page Scope:** Required

---

### 11. TESTIMONIALS

**Dashboard Route:** `/dashboard/testimonials`  
**Database Table:** `testimonials`

#### Operations Chain:

**LIST Testimonials:**
- API: `GET /api/admin/testimonials?page_id=...`
- Auth: `withContentManagerAuth`
- Repo: `Repository.findAll("testimonials")`
- **VERIFIED:** ✅ Content manager access

**UPDATE Testimonial (ZT-owned fields only):**
- API: `PATCH /api/admin/testimonials/[id]`
- Writable: `media_id`, `approved`, `is_active`, `display_order`, `page_id` (repository.ts:132)
- Read-only: `customer_name`, `rating`, `comment` (Google-owned when `source='google'`)
- **VERIFIED:** ⚠️ Google content protection (clean GBP path)

**Google Reviews Sync:**
- API: `POST /api/admin/google/reviews/sync` (google/reviews/sync/route.ts)
- Auth: `withSuperAdminAuth`
- Handler: Google Business Profile sync
- DB: Upserts to `testimonials` with `source='google'`, `source_provider='google'`
- **VERIFIED:** ✅ Dedicated sync route, super-admin only

**CREATE Testimonial (Manual):**
- Generic route supports creation of non-Google testimonials
- **VERIFIED:** ✅ ZT-owned testimonials can be created

**DELETE Testimonial:**
- Generic route supports DELETE
- Soft delete via `is_active = false`

**Authorization:** Content manager (admin or super_admin)  
**Google Integration:** Read-only for Google-sourced testimonials

---

### 12. WEBSITE CMS

**Dashboard Route:** `/dashboard/website`  
**Database Tables:** `website_pages`, `hero_slides`, `faqs`, `services`, `gallery`, `promotions`

#### Operations Chain:

**LIST Pages:**
- API: `GET /api/admin/website-pages`
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("website-pages")`
- **VERIFIED:** ✅ Generic list

**UPDATE Page Content:**
- API: `PATCH /api/admin/website-pages/[id]`
- Writable: `title`, `subtitle`, `content`, `seo_title`, `seo_description`, toggle flags
- Immutable: `page_key` (after creation)
- **VERIFIED:** ✅ Generic update

**Hero Slides:**
- API: `GET/POST/PATCH/DELETE /api/admin/hero-slides`
- Page-scoped: Requires `page_id`
- Writable: `badge`, `title`, `highlight`, `subtitle`, `media_id`, `cta_text`, `cta_link`, etc.
- **VERIFIED:** ✅ Page-scoped, canonical media

**FAQs:**
- API: `GET/POST/PATCH/DELETE /api/admin/faqs`
- Page-scoped: Requires `page_id`
- **VERIFIED:** ✅ Page-scoped resource

**Authorization:** Admin or above  
**Page Scope:** Most resources require `page_id` context

---

### 13. BUSINESS SETTINGS

**Dashboard Route:** `/dashboard/settings`  
**Database Tables:** `business_settings`, `branding`, `branding_assets`

#### Operations Chain:

**GET Settings:**
- API: `GET /api/admin/business-settings`
- Auth: `withAdminAuth`
- Repo: `Repository.findAll("business-settings")` (singleton)
- **VERIFIED:** ✅ Generic read

**UPDATE Settings:**
- API: `PATCH /api/admin/business-settings/[id]`
- Writable: Extensive list (business name, contact info, social links, coordinates, etc.)
- Canonical media: `logo_media_id`, `logo_light_media_id`, `favicon_media_id`
- **VERIFIED:** ✅ Canonical media fields

**Branding:**
- API: `GET /api/admin/branding`
- Auth: `withSuperAdminAuth`
- **VERIFIED:** ✅ Super-admin only

**Authorization:** Admin for business_settings, super_admin for branding

---

## RESOURCES WITHOUT DASHBOARD PAGES

### Code exists but no dedicated UI identified:

1. **booking-history** — API exists, no dedicated page (inline in booking view?)
2. **booking-notes** — API exists, no dedicated page (inline in booking view?)
3. **activity-logs** — API exists, no dashboard management page
4. **contact-messages** — Has `/dashboard/messages` page
5. **menu-items** — Part of `/dashboard/menu` page
6. **menu-categories** — Part of `/dashboard/menu` page
7. **service-categories** — Part of `/dashboard/services` page
8. **nav_cards**, **info_cards**, **package_cards** — Inline in website CMS
9. **branding-assets** — Part of branding management

### Nonexistent tables (previous audit findings):

1. **staff** — No dashboard page (reported absent from DB)
2. **staff-availability** — No dashboard page (reported absent from DB)
3. **staff-leave** — No dashboard page (reported absent from DB)
4. **system-settings** — No dashboard page (reported absent from DB)
5. **business-closures** — No dashboard page (reported absent from DB)
6. **notification-queue** — Internal queue, no dashboard (reported absent from DB)
7. **file-uploads** — Internal tracking, no dashboard (reported absent from DB)
8. **service-charges** — Dedicated route exists: `/api/admin/services/[slug]/charges`

---

## SPECIAL PATTERNS

### 1. Page-Scoped Resources

Resources that require `page_id` context parameter:
- services
- gallery
- promotions
- hero_slides
- faqs
- nav_cards, info_cards, package_cards
- media_assets (optional `page_id`)

**Implementation:** `src/lib/page-scope.ts` enforces scope guard.

### 2. Dedicated-Route-Only Resources

Resources that MUST NOT use generic `[resource]` routes:
- **service_charges** — Must use `/api/admin/services/[slug]/charges`

**Protection:** `isDedicatedRouteOnlyResource()` returns 404 on generic route.

### 3. Specialized Handlers

Resources with custom business logic (not generic Repository):
- **bookings** → `BookingHandler` (uses RPCs)
- **customer-memberships** → `MembershipHandler` (server-derived fields)

### 4. Super-Admin-Only Resources

Resources restricted to `withSuperAdminAuth`:
- membership-plans
- membership-plan-benefits
- roles
- profiles (team management)
- Google/Gmail/WhatsApp integrations
- Branding

### 5. Owner-Scoped Resources

Resources filtered to authenticated user:
- **notifications** — `profile_id = auth.profile.id`

---

## PHASE 2 SUMMARY

### Code-Path Verification Complete

**Dashboard Pages:** 20  
**API Routes:** 41 (3 generic + 38 dedicated)  
**Configured Resources:** 42  
**Traced Operations:** 13 major features

### Code-Level Findings

1. ✅ **All major features have UI → API → Repository chains**
2. ✅ **Authorization gates properly implemented**
3. ✅ **Specialized handlers for bookings and memberships**
4. ✅ **Page-scoped resources properly guarded**
5. ⚠️ **9 resources reported absent from DB (previous audit) — code exists but table may not**
6. ⚠️ **media_assets has limited write access (alt_text, category only)**
7. ⚠️ **notifications RLS status unclear (migration added policies, need verification)**
8. ⚠️ **Dual getSupabaseAdmin() implementations**

### Next Phase Requirements

**Phase 3 (Database-to-Dashboard Map) MUST verify:**
1. Which of the 42 configured resources actually exist in Supabase
2. RLS policies for each table
3. Grants and permissions
4. Orphaned tables (exist in DB but not in dashboard)
5. customer_memberships table existence (critical)
6. staff tables existence
7. service_charges table existence
8. system_settings, business_closures, notification_queue, file_uploads tables

**Cannot proceed to runtime verification without database access.**

---

**Phase 2 Complete: 2026-12-01**  
**Next: Phase 3 — Connect to Supabase and inventory database**