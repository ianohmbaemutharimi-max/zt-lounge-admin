# Dashboard ↔ Supabase Integration Audit — PHASE 1: BASELINE

**Audit Date:** 2026-12-01  
**Auditor:** Automated Analysis  
**Branch:** `migration/remove-drizzle`  
**Audit Type:** Read-only verification  
**Project:** zt-lounge-admin  
**Supabase Project:** jczwilrysvnhcjzjztbi

---

## 1. ENVIRONMENT

### 1.1 Repository State
- **Branch:** `migration/remove-drizzle`
- **Working Tree:** Modified (TypeScript fixes from previous task)
- **Git Status:** 24 modified files, several untracked files

### 1.2 Technology Stack
- **Framework:** Next.js 16.2.6 (App Router)
- **Database:** Supabase PostgreSQL
- **Database Client:** @supabase/supabase-js 2.112.2
- **Auth:** Supabase Auth with @supabase/ssr 0.12.4
- **State Management:** Zustand 5.0.14
- **Data Fetching:** @tanstack/react-query 5.101.4
- **Form Management:** react-hook-form 7.82.0 + zod 4.4.3

### 1.3 Database Configuration
- **URL:** https://jczwilrysvnhcjzjztbi.supabase.co
- **Auth:** Anon key (public) + Service role key (server-only)
- **Connection:** Server-side via Supabase client, no direct Postgres pooler

---

## 2. DASHBOARD ROUTES INVENTORY

### 2.1 Page Routes (25 total)

Located in `src/app/`:

**Public/Auth Routes (5):**
1. `/` — Landing page
2. `/login` — Authentication
3. `/auth/callback` — OAuth callback
4. `/auth/accept-invitation` — Team invitation acceptance
5. `/unauthorized` — Access denied page

**Dashboard Routes (20):**
1. `/dashboard` — Overview with stats
2. `/dashboard/bookings` — Booking management
3. `/dashboard/customers` — Customer directory
4. `/dashboard/services` — Service catalog
5. `/dashboard/menu` — Menu items (food/beverage)
6. `/dashboard/gallery` — Gallery images
7. `/dashboard/media` — Media library
8. `/dashboard/promotions` — Promotions/offers
9. `/dashboard/testimonials` — Customer testimonials
10. `/dashboard/memberships` — Membership plans & customer memberships
11. `/dashboard/members` — Team members (staff/admin)
12. `/dashboard/team` — Team invitations
13. `/dashboard/notifications` — Admin notifications
14. `/dashboard/messages` — Contact form messages
15. `/dashboard/external-inbox` — Gmail/WhatsApp integration
16. `/dashboard/google-reviews` — Google Business Profile reviews
17. `/dashboard/google-business-profile` — GBP connection settings
18. `/dashboard/website` — CMS (pages, hero slides, FAQs)
19. `/dashboard/settings` — Business settings & branding
20. `/dashboard/chat` — Chat interface (AI assistant)

**Additional Public Routes:**
1. `/reviews` — Public reviews page

---

## 3. CONFIGURED RESOURCES

### 3.1 Resource Config (`src/lib/resource-config.ts`)

**Total Configured Resources: 42**

| Resource | Table | Search Fields | Default Sort |
|----------|-------|---------------|--------------|
| bookings | bookings | booking_number, customer_id | created_at DESC |
| booking-history | booking_history | - | created_at DESC |
| booking-notes | booking_notes | - | created_at DESC |
| customers | customers | full_name, email, phone | created_at DESC |
| services | services | name, description | display_order ASC |
| service-categories | service_categories | name, description | display_order ASC |
| menu-items | menu_items | name, description, category | display_order ASC |
| menu-categories | menu_categories | name, description | display_order ASC |
| staff | staff | full_name, email, position | created_at DESC |
| staff-availability | staff_availability | - | weekday ASC |
| staff-leave | staff_leave | - | start_date DESC |
| gallery | gallery | title, category, description | display_order ASC |
| file-uploads | file_uploads | - | created_at DESC |
| media_assets | media_assets | - | created_at DESC |
| testimonials | testimonials | customer_name, comment | display_order ASC |
| contact-messages | contact_messages | full_name, email, message | created_at DESC |
| faqs | faqs | question, answer, category | display_order ASC |
| promotions | promotions | title, description | start_date DESC |
| hero-slides | hero_slides | - | display_order ASC |
| website-pages | website_pages | title, page_key, seo_title | page_key ASC |
| business-settings | business_settings | - | - |
| system-settings | system_settings | - | - |
| notifications | notifications | - | created_at DESC |
| activity-logs | activity_logs | - | created_at DESC |
| business-closures | business_closures | - | closure_date ASC |
| profiles | profiles | full_name, email | created_at DESC |
| roles | roles | - | name ASC |
| membership-plans | membership_plans | name, slug, description | display_order ASC |
| membership-plan-benefits | membership_plan_benefits | description | display_order ASC |
| customer-memberships | customer_memberships | member_number, customer_id | registered_at DESC |
| service-charges | service_charges | name | sort_order ASC |
| nav_cards | (not in config) | - | - |
| info_cards | (not in config) | - | - |
| package_cards | (not in config) | - | - |
| branding | branding | - | created_at DESC |
| branding-assets | branding_assets | - | created_at DESC |

**Note:** `nav_cards`, `info_cards`, and `package_cards` are in `ADMIN_RESOURCES` but not in `RESOURCE_CONFIG`. They may use dedicated routes or inline handling.

### 3.2 Resources Marked as Nonexistent in Previous Audits

The following resources are configured in code but were reported as absent from the live database:

1. **staff** — Referenced in validation, repository, resource-config
2. **staff-availability** — Referenced in validation, repository, resource-config
3. **staff-leave** — Referenced in validation, repository, resource-config
4. **customer-memberships** — Referenced extensively (MembershipHandler, etc.)
5. **service-charges** — Referenced in validation, repository, resource-config
6. **system-settings** — Referenced in repository, resource-config
7. **business-closures** — Referenced in repository, resource-config
8. **notification-queue** — Referenced in repository (RESPONSE_ALLOWLISTS, WRITABLE_FIELDS)
9. **file-uploads** — Referenced in repository, resource-config

**Action Required:** Verify current database state against these findings.

---

## 4. API ROUTES INVENTORY

### 4.1 Generic Admin Routes (3)

Located in `src/app/api/admin/`:

1. **`[resource]/route.ts`** — Generic CRUD (GET list, POST create)
2. **`[resource]/batch/route.ts`** — Batch operations
3. **`[resource]/[id]/route.ts`** — Individual record (GET, PATCH, DELETE)

### 4.2 Dedicated Admin Routes (38)

**Bookings (2):**
- `/api/admin/bookings/[id]/confirm` — Confirm booking
- `/api/admin/bookings/[id]/status` — Update booking status

**Contact Messages (2):**
- `/api/admin/contact-messages/pending-count` — Get unread count
- `/api/admin/contact-messages/[id]/reply` — Reply to message

**Customer Memberships (2):**
- `/api/admin/customer-memberships/[id]/cancel` — Cancel membership
- `/api/admin/customer-memberships/[id]/renew` — Renew membership

**Media (4):**
- `/api/admin/media/import-external` — Import from URL
- `/api/admin/media_assets` — List media assets
- `/api/admin/media_assets/[id]` — Get/update media asset
- `/api/admin/media_assets/[id]/replace` — Replace media file

**Notifications (5):**
- `/api/admin/notifications` — Custom notifications list
- `/api/admin/notifications/mark-all-read` — Mark all as read
- `/api/admin/notifications/mark-read-by-entity` — Mark by entity
- `/api/admin/notifications/read` — Mark as read
- `/api/admin/notifications/unread-count` — Get unread count

**Team Management (5):**
- `/api/admin/profiles` — List profiles
- `/api/admin/profiles/[id]` — Manage profile
- `/api/admin/roles` — List roles
- `/api/admin/team-directory` — Team directory
- `/api/admin/team-invitations` — Invitation management
- `/api/admin/team-invitations/[id]` — Individual invitation

**Google Integration (6):**
- `/api/admin/google/connections` — GBP connection status
- `/api/admin/google/oauth/start` — Start OAuth flow
- `/api/admin/google/oauth/callback` — OAuth callback
- `/api/admin/google/reviews/sync` — Sync reviews
- `/api/admin/google-reviews` — List reviews
- `/api/admin/google-reviews/[id]` — Manage review

**Gmail Integration (4):**
- `/api/admin/gmail/connections` — Gmail connection status
- `/api/admin/gmail/oauth/start` — Start OAuth
- `/api/admin/gmail/oauth/callback` — OAuth callback
- `/api/admin/gmail/sync` — Sync inbox

**WhatsApp Integration (2):**
- `/api/admin/whatsapp/connections` — WhatsApp connection
- `/api/admin/whatsapp/webhook` — Webhook handler

**Other (6):**
- `/api/admin/upload` — File upload
- `/api/admin/inbound-messages` — External messages
- `/api/admin/services/[slug]/charges` — Service charges (page-scoped)
- `/api/admin/services/[slug]/charges/[id]` — Individual charge
- `/api/admin/business-settings/branding` — Branding settings
- `/api/admin/branding-assets-view` — Branding assets view

**Total Dedicated Routes:** 38

---

## 5. REPOSITORY LAYER

### 5.1 Repository Class (`src/lib/repository.ts`)

**Generic CRUD Methods:**
- `findAll(table, options)` — Paginated list with filters, search, sort
- `findAllMatching(table, options)` — Unpaginated list (for canonical filtering)
- `findById(table, id)` — Single record
- `create(table, payload, serverFields)` — Insert
- `update(table, id, payload, serverFields)` — Update
- `delete(table, id)` — Delete
- `batchDelete(table, ids)` — Bulk delete
- `count(table, filters)` — Count records

**Security Features:**
- `IMMUTABLE_FIELDS` — Stripped from client input (id, created_at, updated_at, etc.)
- `SENSITIVE_FIELDS` — Never returned in responses (password_hash, ip_address, etc.)
- `WRITABLE_FIELDS` — Per-table allowlist for creates/updates
- `RESPONSE_ALLOWLISTS` — Per-table allowlist for reads
- Schema-resilient column resolution (graceful degradation for missing columns)

### 5.2 Specialized Handlers

**BookingHandler (`src/lib/booking-handler.ts`):**
- `create(data)` — Uses `admin_booking()` RPC
- `update(id, data, actorId)` — Field-level validation
- `updateStatus(id, status, actorId)` — State machine enforcement
- `confirm(id, actorId)` — Uses `confirm_booking()` RPC

**MembershipHandler (`src/lib/membership-handler.ts`):**
- `create(data)` — Server-side member_number, price snapshots, expiry calculation
- `update(id, data)` — Status transitions only (customer_id/plan_id immutable)
- `renew(id)` — Extends expiry by one year
- `cancel(id)` — Marks as cancelled (terminal state)

---

## 6. CONTRACT MAPPING

### 6.1 Field Mapping (`src/lib/contract/mapping.ts`)

**Tables with snake_case → camelCase mapping:**
1. **bookings** — 18 fields mapped
2. **staff** — 11 fields mapped (table doesn't exist)
3. **notifications** — 11 fields mapped
4. **contact_messages** — 9 fields mapped

**Tables WITHOUT mapping (intentionally snake_case):**
1. **customers** — UI expects `full_name`, not `fullName`
2. **services** — UI expects `is_active`, `category_id`, `media_id`
3. **All other tables** — Default to snake_case

**Contract Direction:**
- `mapToPublicContract(table, row)` — Database → API (snake → camel)
- `mapFromPublicContract(table, data)` — API → Database (camel → snake)
- `mapArrayToPublicContract(table, rows)` — Array mapping

---

## 7. AUTHENTICATION & AUTHORIZATION

### 7.1 Supabase Client Implementations

**Three Client Types:**

1. **`getSupabaseServerReadOnly()`** (`src/lib/supabase/server.ts`)
   - For Server Components
   - Read-only cookies via `next/headers`
   - Uses anon key
   - RLS enforced

2. **`getSupabaseServer()`** (`src/lib/supabase/server.ts`)
   - For Route Handlers / Server Actions
   - Writable cookies
   - Uses anon key
   - RLS enforced

3. **`getSupabaseAdmin()`** (TWO implementations)
   - **`src/lib/supabase/admin.ts`** — Synchronous, typed with `Database`
   - **`src/lib/supabase/server.ts`** — Async, dynamically imported
   - Uses service role key
   - **Bypasses RLS**
   - Server-only

**Security Note:** Dual `getSupabaseAdmin()` implementations create inconsistency. Some routes import from `admin.ts` (sync), others from `server.ts` (async).

### 7.2 Role Hierarchy

**Defined Roles:**
1. **super_admin** — System owner, full access
2. **admin** — Operational admin, limited access

**Previous Role (Obsolete):**
- **manager** — Removed in two-role simplification

**Role Checks:**
- `ADMIN_ROLES` = `["super_admin", "admin"]`
- `CONTENT_MANAGER_ROLES` = `["super_admin", "admin"]`
- `EMPLOYEE_ROLES` = `["super_admin", "admin"]`

### 7.3 Authorization Wrappers

**Route-Level Authorization:**
- `withAdminAuth(handler)` — Requires admin or super_admin
- `withContentManagerAuth(handler)` — Requires admin or super_admin
- `withSuperAdminAuth(handler)` — Requires super_admin only

**Page-Level Authorization:**
- `requireAuth(req?)` — Any authenticated user
- `requireAdmin(req?, allowedRoles?)` — Admin or super_admin
- `requireSuperAdmin(req?)` — Super_admin only

**Session Context:**
```typescript
{
  supabase: SupabaseClient,
  user: { id, email, role },
  profile: { id, full_name, role_id, role_name }
}
```

### 7.4 Super Admin-Only Resources

The following resources require `withSuperAdminAuth`:
1. **membership-plans** — Commerce product definitions
2. **membership-plan-benefits** — Plan benefits
3. **roles** — Role management
4. **profiles** — Staff profile management (self-action prevention enforced)

**Rationale:** Only the system owner can modify team structure and product catalog.

---

## 8. ACTIVITY LOGGING

### 8.1 Activity Logger (`src/lib/audit/logger.ts`)

**Logged Operations:**
- CREATE
- UPDATE
- DELETE
- LOGIN_SUCCESS / LOGIN_FAILURE
- Team invitation actions (created, resent, accepted, revoked)

**Log Target:** `activity_logs` table

**Fields Captured:**
- `profile_id` — Actor
- `action` — Operation type
- `table_name` — Target table
- `record_id` — Target record
- `created_at` — Timestamp

**Note:** `details` parameter exists in call-site contract but is not persisted.

---

## 9. VALIDATION LAYER

### 9.1 Admin Resources (`src/lib/validation/admin.ts`)

**Total Resources in ADMIN_RESOURCES Set: 41**

Includes all resources from resource-config plus:
- nav_cards
- info_cards
- package_cards

### 9.2 Dedicated-Route-Only Resources

**Resources that MUST NOT use generic routes:**
- `service_charges` — Must use `/api/admin/services/[slug]/charges`

**Protection:** `isDedicatedRouteOnlyResource()` check in generic route returns 404.

### 9.3 Validation Sets

**Per-Table Configuration:**
- `ORDERABLE_COLUMNS` — Allowed sort columns (41 tables)
- `FILTERABLE_FIELDS` — Allowed filter columns (included in validation)
- `SEARCHABLE_FIELDS` — Allowed search columns (from resource-config)

---

## 10. PREVIOUS AUDIT FINDINGS SUMMARY

### 10.1 Critical Issues Reported

1. **Tables absent from database but referenced in code:**
   - customer_memberships
   - staff, staff_availability, staff_leave
   - service_charges
   - system_settings, business_closures
   - notification_queue
   - file_uploads

2. **Notifications RLS gap:**
   - RLS enabled but zero policies
   - Application-layer filtering only
   - Owner filter was inside query param loop (bypassable)

3. **Dual getSupabaseAdmin() implementations:**
   - admin.ts (sync)
   - server.ts (async)

4. **media_assets limited write access:**
   - Only alt_text and category writable
   - File metadata read-only

5. **Missing dashboard interfaces:**
   - booking_history, booking_notes may lack UI
   - Some tables have API but no dashboard page

### 10.2 Verification Required

All historical findings must be re-verified against:
- Current database schema (via Supabase)
- Current codebase (branch: migration/remove-drizzle)
- Live RLS policies
- Actual dashboard pages

---

## 11. MIGRATIONS INVENTORY

**Total Migration Files: 68**

**Key Migrations:**
- `20260813_create_media_library_tables.sql` — Media infrastructure
- `20260818_add_team_invitations.sql` — Team management
- `20260824_create_booking_function.sql` — Booking RPC
- `20260827_create_admin_booking_rpc.sql` — Admin booking creation
- `20260926_testimonials_google_reviews_canonical.sql` — Google reviews sync
- `20261009_070000_notifications_owner_scoped_rls.sql` — Notifications RLS
- `20261026_create_membership_plans.sql` — Membership system
- `20261027*` — Large series of schema restructuring (12 migrations)
- `20261129_add_profiles_rls_and_signup_trigger.sql` — Profiles RLS

**Latest Migration Date:** 2026-11-29

---

## 12. NEXT STEPS

### Phase 2: Dashboard-to-Database Map
- Trace each dashboard feature to its database operations
- Verify API endpoints exist and are wired correctly
- Check repository methods and RLS policies

### Phase 3: Database-to-Dashboard Map
- Connect to live Supabase database
- Inventory all tables, views, functions
- Check RLS policies and grants
- Identify orphaned tables

### Phase 4: CRUD Verification
- Verify each operation actually updates the database
- Check for failed writes masquerading as success
- Validate error handling

### Phase 5: Reverse Synchronization
- Check if dashboard reflects database changes
- Verify realtime subscriptions
- Test cache invalidation

### Phase 6: Control Gaps
- Identify what dashboard cannot control
- Distinguish code gaps from permission restrictions
- Document external dependencies

### Phase 7: Security Audit
- Verify RLS policies
- Check authorization enforcement
- Validate role assignments
- Review service-role usage

### Phase 8: Final Report
- Consolidated findings
- Evidence-based recommendations
- Prioritized remediation plan

---

**Baseline Complete: 2026-12-01**