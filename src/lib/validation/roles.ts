/**
 * Permission matrix: resource × action → allowed roles.
 *
 * This is the SINGLE source of truth for authorization. All API routes must
 * route through withAuthGuard(resource, action), which consults this table.
 *
 * If a resource/action is not listed, the request is DENIED by default
 * (fail-closed). No route may default to allowed.
 *
 * Role names must match profiles.role.name in the database:
 *   - "super_admin"
 *   - "admin"
 *   - "content_manager"
 */

export type Role = "super_admin" | "admin" | "content_manager";

export type Action = "create" | "read" | "update" | "delete";

export type PermissionMatrix = Record<string, Partial<Record<Action, Role[]>>>;

export const PERMISSION_MATRIX: PermissionMatrix = {
  website_pages: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  sections: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  gallery: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  gallery_teasers: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  testimonials: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  services: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  menu_categories: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  menu_items: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
    // Handler-level check: content roles (admin, content_manager) may also
    // delete rows where is_sample is true. This is enforced in the repository
    // layer, not at the auth wrapper level.
  },
  media_assets: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  room_layouts: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  trust_badges: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  cross_sell_items: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  customers: {
    create: ["super_admin", "admin"],
    read: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin", "admin"],
  },
  bookings: {
    create: ["super_admin", "admin"],
    read: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin", "admin"],
  },
  business_settings: {
    create: ["super_admin", "admin"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin"],
    delete: ["super_admin"],
    // NOTE: The database may allow public reads via anon key / RLS; this API
    // layer enforces admin+ for writes. Read access here is stricter than the
    // database-level policy, which may allow anonymous access to business settings.
  },
  profiles: {
    create: ["super_admin"],
    read: ["super_admin", "admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  roles: {
    create: ["super_admin"],
    read: ["super_admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  invitations: {
    create: ["super_admin"],
    read: ["super_admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  "activity-logs": {
    read: ["super_admin"],
    delete: ["super_admin"],
  },
  notifications: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
    // NOTE: Read live policies from the supabase.notifications table should be
    // verified separately. The matrix above reflects the API layer permissions.
    // The database may have RLS policies that further restrict read access.
  },
  "membership-plans": {
    create: ["super_admin"],
    read: ["super_admin", "admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  "membership-plan-benefits": {
    create: ["super_admin"],
    read: ["super_admin", "admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  "customer-memberships": {
    create: ["super_admin", "admin"],
    read: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin"],
  },
  faqs: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  promotions: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  "hero-slides": {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  "service-categories": {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  nav_cards: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  info_cards: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
  package_cards: {
    create: ["super_admin", "admin", "content_manager"],
    read: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin"],
  },
};

/**
 * Look up allowed roles for a resource/action pair.
 * Returns empty array (deny all) if the entry is missing — fail closed.
 */
export function allowedRoles(resource: string, action: Action): Role[] {
  const entry = PERMISSION_MATRIX[resource];
  if (!entry) return [];
  const roles = entry[action];
  if (!roles) return [];
  return roles;
}

/**
 * Check whether a role is permitted for a resource/action.
 */
export function isAllowed(resource: string, action: Action, role: Role): boolean {
  return allowedRoles(resource, action).includes(role);
}

/**
 * All known roles, in hierarchy order.
 */
export const ALL_ROLES: Role[] = ["super_admin", "admin", "content_manager"];
