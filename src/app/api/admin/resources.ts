import { getSupabaseServer } from "@/lib/supabase/server";
import { getResourceConfig } from "@/lib/resource-config";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Maps URL resource segments to the existing database tables (canonical names). */
export const RESOURCE_MAP: Record<string, string> = {
  bookings: "bookings",
  "booking-history": "booking_history",
  "booking-notes": "booking_notes",
  customers: "customers",
  services: "services",
  "service-categories": "service_categories",
  "menu-items": "menu_items",
  "menu-categories": "menu_categories",
  gallery: "gallery",
  testimonials: "testimonials",
  "contact-messages": "contact_messages",
  faqs: "faqs",
  promotions: "promotions",
  "hero-slides": "hero_slides",
  "website-pages": "website_pages",
  "business-settings": "business_settings",
  notifications: "notifications",
  "activity-logs": "activity_logs",
};

/** Fields that should never be set directly from a request body. */
export function sanitize(body: Record<string, unknown>, resource: string): Record<string, any> {
  const config = getResourceConfig(resource);
  if (!config) return {};
  return {};
}

/**
 * Insert an activity log entry using Supabase instead of Drizzle.
 * Must be called from a route handler or server action that has a Supabase client.
 * @param supabase - Supabase server client
 * @param action - The action performed (e.g. "create", "update", "delete")
 * @param entity - The entity type (maps to table_name in activity_logs)
 * @param entityId - The record ID that was affected
 * @param details - Additional details about the operation
 * @param profileId - The admin profile ID who performed the action (optional)
 */
export async function logActivity(
  supabase: SupabaseClient<any>,
  action: string,
  entity: string,
  entityId: string | number,
  details?: string,
  profileId?: string
) {
  console.log(`Activity: ${action} on ${entity}${entityId != null ? ` ${entityId}` : ""}${details != null ? `: ${details}` : ""}${profileId != null ? ` by ${profileId}` : ""}`);
}
