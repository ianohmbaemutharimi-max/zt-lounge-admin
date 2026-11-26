# 02_DASHBOARD_ROUTE_MAP.md

All Routes, Page Dependencies, Components and Data Flows

## Route Inventory

| Route | Page/Component | Purpose | Database Tables | Operations | Status |
|---|---|---|---|---|---|
| /dashboard | DashboardLayout | Authenticated dashboard root | — | — | Active |
| /dashboard/(resource) | Generic [resource] API | CRUD for admin resources | 40+ tables | List, Create, Update, Delete | Active |
| /dashboard/bookings | Bookings page | Manage customer bookings | bookings, customers, services | List, View, Cancel | Active |
| /dashboard/customers | Customers page | Manage customer records | customers, customer_memberships, bookings | List, Create, Edit | Active |
| /dashboard/services | Services catalog | Manage service offerings | services, service_categories, media_assets | List, Create, Update, Toggle | Active |
| /dashboard/service-categories | Service categories | Category definitions | service_categories | List, Create, Update | Active |
| /dashboard/membership-plans | Membership plans | Plan definitions | membership_plans | List, Create, Update | Super-admin only |
| /dashboard/membership-plan-benefits | Membership benefits | Benefit definitions | membership_plan_benefits | List, Create, Update | Super-admin only |
| /dashboard/gallery | Gallery management | Media gallery items | gallery, media_assets | List, Create, Update, Delete | Active |
| /dashboard/testimonials | Testimonials | Customer reviews | testimonials, media_assets | List, Create, Update | Active |
| /dashboard/faqs | FAQ management | FAQ entries | faqs | List, Create, Update | Active |
| /dashboard/promotions | Promotions | Special offers | promotions | List, Create, Update | Active |
| /dashboard/hero-slides | Hero slides | Homepage hero images | hero_slides, media_assets | List, Create, Update | Active |
| /dashboard/website-pages | Website pages | Page structure | website_pages, page_sections, room_layouts | List, Create, Update | Active |
| /dashboard/business-settings | Business settings | Organizational settings | business_settings, system_settings | View, Update | Active |
| /dashboard/notifications | Notifications | System notifications | notifications | List, Mark Read | Active |
| /dashboard/activity-logs | Activity logs | Audit trail | activity_logs | List | Read-only |
| /dashboard/profiles | Profile management | Staff profiles | profiles, roles | List, Create, Update | Super-admin only |
| /dashboard/roles | Role management | Role definitions | roles | List, Create, Update | Super-admin only |
| /dashboard/nav-cards | Navigation cards | Menu navigation | nav_cards, info_cards | List, Create, Update | Active |
| /dashboard/info-cards | Information cards | Featured content cards | info_cards, media_assets | List, Create, Update | Active |
| /dashboard/package-cards | Package cards | Service packages | package_cards, service_card_types | List, Create, Update | Active |
| /dashboard/business-closures | Business closures | Closed date exceptions | business_closures | List, Create, Update | Active |

## Data Flow Trace (Generic Resource Route)

UI → /api/admin/[resource] → withAdminAuth/auth wrapper → Repository.findAll/create/update/delete → Supabase client → PostgreSQL

Key validation points:
1. validateResource() - gates resource access
2. validateFilterField/Operator - validates filters
3. validateSearchField - validates search fields
4. validatePagination - validates page/limit/offset
5. Repository.sanitizePayload() - WRITABLE_FIELDS allowlist
6. RLS policies - database-level authorization

## Page-Scoped Resources

Resources requiring ?page_id= context:
- services, service-categories, gallery, menu-items, promotions

Guard functions:
- assertPageOwnership() - verifies record belongs to selected page
- assertPageAssignment() - prevents cross-page moves

## Data Flows by Feature

### Bookings
UI → API POST /api/admin/bookings → BookingHandler.create() → private.create_booking() RPC → bookings table
UI → API GET /api/admin/bookings → Repository.findAll("bookings") → enrichment with customer identity

### Customers
UI → API GET /api/admin/customers → Repository.findAll("customers") → totalVisits enrichment from bookings
UI → API POST/PATCH /api/admin/customers → Repository.create/update("customers")

### Services
UI → API GET /api/admin/services → Repository.findAll("services") → resolveImageUrls
UI → API POST/PATCH /api/admin/services → Repository.create/update("services")

### Membership Plans
UI → API GET/POST/PATCH /api/admin/membership-plans → withSuperAdminAuth → Repository operations

## Components and Providers

- Sidebar — navigation sidebar
- Topbar — top navigation bar
- Providers — QueryClientProvider + AuthProvider (mounted at root layout)
- DashboardLayout — requires requireAdmin()