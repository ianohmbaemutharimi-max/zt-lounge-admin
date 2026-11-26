# 04_DASHBOARD_DATABASE_MAPPING.md

Detailed Mapping of Dashboard Operations to Live Database Objects

## Dashboard-to-Database Mapping Matrix

| Dashboard Feature | Referenced Table | Live Table Exists? | Column Compatibility | RLS Compatibility | CRUD Implementation | Finding |
|---|---|---|---|---|---|---|
| Bookings list | bookings | Yes | Compatible | RLS enabled, policies exist | GET via Repository.findAll | OK |
| Bookings cancel | bookings | Yes | Compatible | RLS DELETE via super_admin | RPC cancel_booking | OK |
| Customers list | customers | Yes | Compatible | RLS enabled | GET via Repository.findAll | OK |
| Customer create/edit | customers | Yes | Compatible | RLS enabled | POST/PATCH via Repository | OK |
| Services list | services | Yes | Compatible | RLS enabled | GET via Repository.findAll | OK |
| Services create/edit | services | Yes | Compatible | RLS enabled | POST/PATCH via Repository | OK |
| Service categories | service_categories | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Gallery items | gallery | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Media assets | media_assets | Yes | Compatible | RLS enabled | GET only (alt_text, category writable) | Partial |
| Testimonials | testimonials | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| FAQs | faqs | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Promotions | promotions | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Hero slides | hero_slides | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Website pages | website_pages | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Page sections | page_sections | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Room layouts | room_layouts | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Membership plans | membership_plans | Yes | Compatible | RLS enabled | Super-admin only | OK |
| Membership benefits | membership_plan_benefits | Yes | Compatible | RLS enabled | Super-admin only | OK |
| Customer memberships | customer_memberships | Yes | Compatible | RLS enabled | Via MembershipHandler | OK |
| Profiles | profiles | Yes | Compatible | RLS enabled | Super-admin only | OK |
| Roles | roles | Yes | Compatible | RLS enabled | Super-admin only | OK |
| Notifications | notifications | Yes | Compatible | RLS enabled | Owner-scoped GET | OK |
| Activity logs | activity_logs | Yes | Compatible | RLS enabled | Read-only | OK |
| Business settings | business_settings | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| System settings | system_settings | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Nav cards | nav_cards | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Info cards | info_cards | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Package cards | package_cards | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Business closures | business_closures | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Service charges | service_charges | Yes | Compatible | RLS enabled | Dedicated route only | OK |
| Staff | staff | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Staff availability | staff_availability | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Staff leave | staff_leave | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Contact messages | contact_messages | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Menu items | menu_items | Yes | Compatible | RLS enabled | Generic CRUD | OK |
| Menu categories | menu_categories | Yes | Compatible | RLS enabled | Generic CRUD | OK |

## Notable Observations

1. service_charges is DEDICATED_ROUTE_ONLY — generic /api/admin/[resource] refuses it
2. media_assets has limited WRITABLE_FIELDS (only alt_text, category)
3. customer_memberships uses MembershipHandler (not generic Repository.create)
4. bookings uses BookingHandler (not generic Repository.create)
5. Page-scoped resources require ?page_id= context parameter

## Tables with No Dashboard Interface (potentially unused)

Tables in database but possibly not covered by dashboard:
- cross_sell_items
- trust_badges
- page_features
- branding
- branding-assets
- notification_queue
- file_uploads
- booking_history
- booking_notes

Note: booking_history and booking_notes have RESPONSE_ALLOWLISTS entries but may lack dedicated UI pages