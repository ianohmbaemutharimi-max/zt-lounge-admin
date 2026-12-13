# ZT Lounge Admin — Dashboard Module Inventory

## Dashboard Modules (from src/app/dashboard/ and src/features/)

| # | Module | Route | Database Tables Used | Repository/Service | API Route/Server Action |
|---|--------|-------|---------------------|-------------------|------------------------|
| 1 | Dashboard Overview | /dashboard | bookings, customers, services, notifications, activity_logs | Repository (generic) | /api/dashboard/stats, /api/admin/[resource] |
| 2 | Bookings | /dashboard/bookings | bookings, customers, service_categories, profiles, guests, booking_notes, booking_history | BookingHandler, Repository | /api/admin/bookings, /api/admin/bookings/[id]/confirm, /api/admin/bookings/[id]/status |
| 3 | Customers | /dashboard/customers | customers | Repository (generic) | /api/admin/customers |
| 4 | Membership | /dashboard/memberships | membership_plans, membership_plan_benefits, customer_memberships (ABSENT) | MembershipHandler, Repository | /api/admin/membership-plans, /api/admin/customer-memberships |
| 5 | Membership Plans | /dashboard/memberships | membership_plans, membership_plan_benefits | Repository (generic) | /api/admin/membership-plans |
| 6 | Services | /dashboard/services | services, service_categories, service_card_types, media_assets | Repository (generic) | /api/admin/services |
| 7 | Service Categories | /dashboard/services | service_categories, website_pages | Repository (generic) | /api/admin/service-categories |
| 8 | Packages | /dashboard/services | package_cards, service_categories, service_card_types, media_assets | Repository (generic) | /api/admin/package_cards |
| 9 | Website Pages | /dashboard/website | website_pages | Repository (generic) | /api/admin/website-pages |
| 10 | Page Sections | /dashboard/website | page_sections, section_types, website_pages | Repository (generic) | /api/admin/page-sections |
| 11 | Media Library | /dashboard/media | media_assets | Repository (generic) | /api/admin/media_assets |
| 12 | Gallery | /dashboard/gallery | gallery, media_assets, website_pages | Repository (generic) | /api/admin/gallery |
| 13 | Hero Slides | /dashboard/website | hero_slides, website_pages, media_assets | Repository (generic) | /api/admin/hero-slides |
| 14 | Promotions | /dashboard/promotions | promotions, website_pages, media_assets | Repository (generic) | /api/admin/promotions |
| 15 | Nav Cards | /dashboard/website | nav_cards, website_pages | Repository (generic) | /api/admin/nav_cards |
| 16 | Info Cards | /dashboard/website | info_cards, website_pages | Repository (generic) | /api/admin/info_cards |
| 17 | FAQs | /dashboard/website | faqs, website_pages | Repository (generic) | /api/admin/faqs |
| 18 | Testimonials | /dashboard/testimonials | testimonials, website_pages, media_assets | Repository (generic) | /api/admin/testimonials |
| 19 | Branding/Settings | /dashboard/settings | branding, branding_assets, branding_asset_types, business_settings | Repository (generic) | /api/admin/branding, /api/admin/business-settings |
| 20 | SEO Management | /dashboard/website | page_seo, website_pages | Repository (generic) | /api/admin/page-seo |
| 21 | Staff/Profiles | /dashboard/team | profiles, roles | Repository (generic) | /api/admin/profiles, /api/admin/roles |
| 22 | Roles/Permissions | /dashboard/team | roles | Repository (generic) | /api/admin/roles |
| 23 | Notifications | /dashboard/notifications | notifications | Repository (generic) | /api/admin/notifications |
| 24 | Activity Logs | /dashboard/activity | activity_logs | Repository (generic) | /api/admin/activity-logs |
| 25 | Contact Messages | /dashboard/messages | contact_messages | Repository (generic) | /api/admin/contact-messages |
| 26 | Invitations | /dashboard/invitations | invitations | Repository (generic) | /api/admin/invitations |

## Modules Referencing Non-Existent Database Tables

| Module | Nonexistent Table | File Reference |
|--------|------------------|----------------|
| Membership | customer_memberships | src/lib/membership-handler.ts, src/lib/repository.ts, src/lib/resource-config.ts, src/lib/validation/admin.ts |
| Staff | staff, staff_availability, staff_leave | src/lib/repository.ts, src/lib/resource-config.ts, src/lib/validation/admin.ts |
| Packages/Charges | service_charges | src/lib/repository.ts, src/lib/resource-config.ts, src/lib/validation/admin.ts |
| System Settings | system_settings, business_closures | src/lib/repository.ts |
| File Uploads | file_uploads | src/lib/repository.ts, src/lib/validation/admin.ts |
| Notification Queue | notification_queue | src/lib/repository.ts |

## Modules with Missing TypeScript Types

The following modules have database tables but NO TypeScript type definitions in `src/types/supabase.ts`:

- Media Library (media_assets)
- Packages (package_cards)
- Membership Plans (membership_plans, membership_plan_benefits, membership_disclaimers)
- Service Categories (service_categories)
- Website Pages (website_pages)
- Page Sections (page_sections, section_types)
- Guests (guests)
- Hero Slides (hero_slides)
- Gallery (gallery)
- Testimonials (testimonials)
- Promotions (promotions)
- FAQs (faqs)
- Contact Messages (contact_messages)
- Nav Cards (nav_cards)
- Info Cards (info_cards)
- Branding (branding, branding_assets, branding_asset_types)
- SEO (page_seo)
- Invitations (invitations)
- Booking Services (booking_services)
- Cross Sell Items (cross_sell_items)
- Trust Badges (trust_badges)
- Room Layouts (room_layouts)
- Page Features (page_features)
- Activity Logs (activity_logs - partially, has type but missing columns)
- Notifications (notifications - partially, has type but missing columns)