# 06_CRUD_COMPLETENESS.md

CRUD Capability Matrix for Dashboard-Managed Tables

| Table | List | View | Add | Edit | Activate/deactivate | Delete/archive | Validation | Authorization |
|---|---|---|---|---|---|---|---|---|
| bookings | Yes | Yes | Yes (via BookingHandler) | Yes (status via RPC) | Yes (cancel via RPC) | No (soft-delete via status) | Yes | withAdminAuth |
| customers | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| services | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| service_categories | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| gallery | Yes | Yes | Yes | Yes | Yes (is_active) | Yes | Yes | withContentManagerAuth |
| media_assets | Yes | Partial | No | Yes (alt_text, category only) | Yes (is_active) | Yes (with guard) | Limited | withAdminAuth |
| testimonials | Yes | Yes | Yes | Yes | Yes (is_visible) | No | Yes | withContentManagerAuth |
| faqs | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| promotions | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| hero_slides | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| website_pages | Yes | Yes | Yes | Yes | Yes (is_published) | No | Yes | withContentManagerAuth |
| page_sections | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| room_layouts | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| membership_plans | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withSuperAdminAuth |
| membership_plan_benefits | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withSuperAdminAuth |
| customer_memberships | Yes | Yes | Yes (via MembershipHandler) | Yes | Yes (status) | No | Yes | withAdminAuth |
| profiles | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withSuperAdminAuth |
| roles | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withSuperAdminAuth |
| notifications | Yes | Partial | Yes | Yes (is_read) | N/A | No | Yes | withAdminAuth |
| activity_logs | Yes | Yes | No | No | N/A | No | N/A | Read-only |
| business_settings | Yes | Yes | No | Yes | N/A | No | Yes | withAdminAuth |
| system_settings | Yes | Yes | No | Yes | N/A | No | Yes | withAdminAuth |
| nav_cards | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| info_cards | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| package_cards | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| business_closures | Yes | Yes | Yes | Yes | Yes (is_closed) | No | Yes | withAdminAuth |
| service_charges | Yes | Yes | Yes | Yes | Yes (status) | No | Yes | Dedicated route only |
| staff | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| staff_availability | Yes | Yes | Yes | Yes | Yes (is_available) | No | Yes | withAdminAuth |
| staff_leave | Yes | Yes | Yes | Yes | Yes (approval_status) | No | Yes | withAdminAuth |
| contact_messages | Yes | Yes | No | Yes (status) | N/A | No | Yes | withAdminAuth |
| menu_items | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |
| menu_categories | Yes | Yes | Yes | Yes | Yes (is_active) | No | Yes | withAdminAuth |

## CRUD Status Definitions

- Fully implemented: List, View, Add, Edit, Activate/deactivate, Delete all present
- Partially implemented: Some operations missing
- Missing: No dashboard interface
- Not applicable: N/A for this table

## Soft-Delete Convention

Most content tables use is_active boolean for soft-delete rather than hard DELETE.
- services: is_active
- gallery: is_active
- promotions: is_active
- hero_slides: is_active
- bookings: status field (cancelled)

## Validation Implementation

Validation performed before writes:
- validateResource() — resource allowlist
- validateFilterField/Operator — filter validation
- validateSearchField — search field validation
- Repository.sanitizePayload() — WRITABLE_FIELDS allowlist
- Constraint message translation (no PG internals exposed)
- Media category validation for media_id references
- Page ownership validation for page-scoped resources

## Authorization Implementation

Server-side authorization in API routes:
- withAdminAuth / withContentManagerAuth / withSuperAdminAuth wrappers
- RLS policies at database level
- Page ownership guards (assertPageOwnership / assertPageAssignment)
- Owner scoping for notifications (profile_id)