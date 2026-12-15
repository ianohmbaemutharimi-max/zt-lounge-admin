# ZT Lounge Admin — Feature Audit

**Date:** 2026-12-12  
**Auditor:** AI Assistant (Cline)  
**Status:** Phase 2 (Data map) in progress — audit table populated from static code analysis

---

## Status Levels

| Level | Meaning | Provable by static reading? |
|-------|---------|------------------------------|
| 0 | Missing | Yes |
| 1 | UI only (mock or hardcoded data) | Yes |
| 2 | Connected (reads real data) | Yes |
| 3 | Working (create, edit, delete, workflow succeeds) | NO — requires DB writes |
| 4 | Hardened (role checks, validation, errors, loading, empty states) | Partially |
| 5 | Tested (automated tests pass) | NO — requires test execution |

Per the rules: Level 3+ marked UNVERIFIED unless run safely against a local/branch database. Production database is read-only for this audit.

## Feature Audit Table

| Feature | Level | Evidence | Gap | Risk |
|---------|-------|----------|-----|------|
| Authentication (login/session) | 2 | src/app/login/page.tsx, src/contexts/AuthContext.tsx, src/proxy.ts | Invite acceptance flow UNVERIFIED | Medium |
| Member Management (profiles list) | 2 | src/app/api/admin/profiles/route.ts (GET) | Create/update/delete UNVERIFIED | Medium |
| Member Management (create profile) | UNVERIFIED | src/app/api/admin/profiles/route.ts (POST, super_admin) | Not tested against production | High |
| Member Management (delete profile) | 0 | No DELETE endpoint found | Missing entirely | Low |
| Bookings (list) | 2 | src/app/api/admin/[resource]/route.ts (bookings) | — | Low |
| Bookings (create) | UNVERIFIED | src/lib/booking-handler.ts (admin_booking RPC) | Not tested against production | High |
| Bookings (confirm) | UNVERIFIED | src/lib/booking-handler.ts (confirm_booking RPC) | Not tested against production | High |
| Bookings (cancel/complete) | UNVERIFIED | src/lib/booking-handler.ts (updateStatus) | Not tested against production | Medium |
| Services (list) | 2 | src/app/api/admin/services/route.ts | — | Low |
| Services (create/update/delete) | UNVERIFIED | Dedicated + generic routes | Not tested against production | Medium |
| Gallery (list) | 2 | src/app/api/admin/gallery/route.ts | — | Low |
| Gallery (create/update/delete) | UNVERIFIED | POST + generic PATCH/DELETE | Not tested against production | Medium |
| Website CMS | 2 | src/features/cms/website-cms.tsx | Create/delete UNVERIFIED | Medium |
| Content Manager | 1 | src/features/content/content-manager.tsx — direct browser DB calls | Tables not in ADMIN_RESOURCES/RESOURCE_CONFIG | High |
| Members (list) | 2 | src/features/members/members-view.tsx | — | Low |
| Memberships | 2 | src/features/memberships/, src/app/api/admin/[resource]/route.ts | Create UNVERIFIED | Medium |
| Settings | 2 | src/features/settings/settings-view.tsx | — | Low |
| Team / Invitations | 2 | src/features/team/invite-dialog.tsx, src/app/api/admin/team-invitations/route.ts | Accept flow UNVERIFIED | Medium |
| Staff Management | 2 | src/features/staff/staff-page.tsx, src/app/api/admin/staff/route.ts | TypeScript recovery, invitation workflow, API routes | Low |
| Testimonials | 2 | src/features/testimonials/, src/app/api/admin/testimonials/route.ts | — | Low |
| Promotions | 2 | src/features/promotions/, src/app/api/admin/promotions/route.ts | — | Low |
| Media Library | 2 | src/features/media/, src/app/api/admin/media_assets/route.ts | — | Low |
| Customers | 2 | src/features/customers/, src/app/api/admin/customers/route.ts | — | Low |
| Dashboard / Overview | 2 | src/features/dashboard/overview.tsx, /api/dashboard/stats | — | Low |
| Google Business Profile / Reviews | 1 | src/features/google-business-profile/, src/features/google-reviews/ | No real API integration verified | Low |
| External Inbox / Messages | 2 | src/features/messages/, src/features/external-inbox/ | — | Low |
| Sections | 2 | src/features/sections/, src/app/api/admin/sections/route.ts | — | Low |
| Pages (website_pages) | 2 | src/features/pages/page-management.tsx | — | Low |
| Nav cards / Info cards / Package cards | 2 | src/lib/resource-config.ts | service_category_id from services table — services must not be retired | Medium |
| Public website renderers | UNVERIFIED | Separate repo zt-lounge-web/ | Out of scope for this audit | — |

---

## Features by Area

### Content
- Website CMS (hero slides, business settings, opening hours, pages): Level 2
- Gallery: Level 2
- Testimonials: Level 2
- Promotions: Level 2
- Sections: Level 2
- Content Manager (page_sections, etc.): Level 1 — direct browser DB calls, UNVERIFIED tables

### Business
- Bookings (list/confirm/cancel): Level 2 read, UNVERIFIED write
- Services: Level 2 read, UNVERIFIED write
- Customers: Level 2
- Memberships: Level 2
- Media Library: Level 2

### Settings
- Business settings: Level 2
- Branding: Level 2
- Google Business Profile: Level 1 (UI only)

### Administration
- Member Management (profiles): Level 2 read, UNVERIFIED create
- Roles: Level 2
- Team / Invitations: Level 2
- Activity logs: Level 2
- Notifications: Level 2

### Public Site Renderers
- Not audited directly (separate zt-lounge-web repo)

---

## UNVERIFIED Items

| Item | Reason |
|------|--------|
| All Level 3+ claims (create, edit, delete, workflow) | Production DB is read-only; cannot safely test writes |
| create_card RPC | Confirmed not to exist |
| gallery_teasers table | Not confirmed in migrations |
| Content Manager tables (page_sections, room_layouts, trust_badges, cross_sell_items) | Not in ADMIN_RESOURCES or RESOURCE_CONFIG; may not exist in DB |
| Public website rendering | Separate repo, not audited here |