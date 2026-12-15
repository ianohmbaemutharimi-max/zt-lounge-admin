import { z } from "zod";

// Role type definition
export type Role = "super_admin" | "admin" | "content_manager";

// Role list - single source of truth
export const ROLES: Role[] = ["super_admin", "admin", "content_manager"];

// Permission matrix: Resource x Action -> Allowed Roles
// Built from VERIFIED DATABASE FACTS
export const PERMISSIONS: Record<string, Record<string, Role[]>> = {
  // Core admin resources
  profiles: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin"],
    update: ["super_admin"], // Users can update own via policy
    delete: ["super_admin"],
  },
  roles: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  invitations: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  activity_logs: {
    select: ["super_admin"],
    insert: ["super_admin"],
    update: ["super_admin"],
    delete: ["super_admin"],
  },
  
  // Business settings
  business_settings: {
    select: ["super_admin", "admin", "content_manager"], // anon can read via policy
    insert: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin"],
  },
  
  // Customer and booking data (admin and super_admin only)
  customers: {
    select: ["super_admin", "admin"],
    insert: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin", "admin"],
  },
  bookings: {
    select: ["super_admin", "admin"],
    insert: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin", "admin"],
  },
  
  // Content management (all three roles)
  website_pages: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
  },
  sections: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
  },
  gallery: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
  },
  gallery_teasers: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
  },
  testimonials: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin", "content_manager"],
  },
  services: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"], // content_manager cannot delete
  },
  menu_categories: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  menu_items: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  room_layouts: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  trust_badges: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  cross_sell_items: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  media: {
    select: ["super_admin", "admin", "content_manager"],
    insert: ["super_admin", "admin", "content_manager"],
    update: ["super_admin", "admin", "content_manager"],
    delete: ["super_admin", "admin"],
  },
  
  // Special resources
  team_directory: {
    select: ["super_admin", "admin"],
    insert: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin", "admin"],
  },
  
  // External integrations
  google_reviews: {
    select: ["super_admin", "admin"],
    insert: ["super_admin", "admin"],
    update: ["super_admin", "admin"],
    delete: ["super_admin", "admin"],
  },
};

// Helper functions for permission checking
export function hasPermission(role: Role, resource: string, action: string): boolean {
  const allowedRoles = PERMISSIONS[resource]?.[action] || [];
  return allowedRoles.includes(role);
}

export function hasAnyPermission(role: Role, resource: string, actions: string[]): boolean {
  return actions.some(action => hasPermission(role, resource, action));
}

export function getAllowedRoles(resource: string, action: string): Role[] {
  return PERMISSIONS[resource]?.[action] || [];
}

// Zod schema for role validation
export const RoleSchema = z.enum(["super_admin", "admin", "content_manager"]);

// Resource name validation
export const ResourceSchema = z.enum(Object.keys(PERMISSIONS));

// Action name validation
export const ActionSchema = z.enum(["select", "insert", "update", "delete"]);

// Permission check schema
export const PermissionCheckSchema = z.object({
  role: RoleSchema,
  resource: ResourceSchema,
  action: ActionSchema,
});

// Helper to get all resources a role can access
export function getResourcesForRole(role: Role): string[] {
  return Object.entries(PERMISSIONS)
    .filter(([_, actions]) => 
      Object.values(actions).some(allowedRoles => allowedRoles.includes(role))
    )
    .map(([resource]) => resource);
}

// Helper to get all actions allowed for a role on a resource
export function getActionsForRole(role: Role, resource: string): string[] {
  return PERMISSIONS[resource] 
    ? Object.entries(PERMISSIONS[resource])
        .filter(([_, allowedRoles]) => allowedRoles.includes(role))
        .map(([action]) => action)
    : [];
}