// ============================================================
// VALIDATION CONFIGURATION
// ============================================================
// Resource allowlists, field configurations, and operator definitions

// ============================================================
// RESOURCE ALLOWLIST
// ============================================================
export const ADMIN_RESOURCES = new Set([
  "bookings",
  "booking-history",
  "booking-notes",
  "customers",
  "services",
  "service-categories",
  "menu-items",
  "menu-categories",
  "gallery",
  "media_assets",
  "testimonials",
  "contact-messages",
  "faqs",
  "promotions",
  "hero-slides",
  "website-pages",
  "business-settings",
  "notifications",
  "activity-logs",
  "profiles",
  "roles",
  "membership-plans",
  "membership-plan-benefits",
  "customer-memberships",
  "nav_cards",
  "info_cards",
  "package_cards",
  "system-settings",
  "sections",
  "service-card-types",
]);

// ============================================================
// DEDICATED-ROUTE-ONLY RESOURCES
// ============================================================
/**
 * Resources whose admin API is served EXCLUSIVELY by a dedicated route that
 * carries its own authorization gate (e.g. /api/admin/services/[slug]/charges
 * resolves the service server-side and enforces page scope).
 *
 * The generic /api/admin/[resource] routes refuse them — fail closed — so a
 * direct call can never bypass that gate. They intentionally REMAIN in
 * ADMIN_RESOURCES above: the repository allowlist shared with the dedicated
 * route (validateResource / WRITABLE_FIELDS) still needs them.
 */
export const DEDICATED_ROUTE_ONLY_RESOURCES = new Set<string>([]);

// ============================================================
// ORDERABLE COLUMNS
// ============================================================
export const ORDERABLE_COLUMNS: Record<string, string[]> = {
  bookings: ["booking_date", "start_time", "end_time", "status", "created_at", "updated_at"],
  "booking-history": ["created_at"],
  "booking-notes": ["created_at"],
  customers: ["full_name", "email", "created_at", "updated_at"],
  services: ["name", "price", "display_order", "created_at", "updated_at"],
  "service-categories": ["name", "display_order", "created_at"],
  nav_cards: ["name", "display_order", "created_at", "updated_at"],
  info_cards: ["name", "display_order", "created_at", "updated_at"],
  package_cards: ["name", "price", "display_order", "created_at", "updated_at"],
  "menu-items": ["name", "price", "display_order", "created_at"],
  "menu-categories": ["name", "display_order", "created_at"],
  gallery: ["title", "category", "display_order", "created_at", "updated_at"],
  testimonials: ["display_order", "created_at", "updated_at"],
  "contact-messages": ["full_name", "status", "created_at"],
  faqs: ["question", "display_order", "created_at", "updated_at"],
  promotions: ["title", "start_date", "end_date", "created_at", "updated_at"],
  "hero-slides": ["display_order", "created_at", "updated_at"],
  "website-pages": ["page_key", "title", "created_at", "updated_at"],
  "business-settings": ["business_name", "created_at", "updated_at"],
  notifications: ["type", "is_read", "created_at"],
  "activity-logs": ["action", "created_at"],
  profiles: ["full_name", "created_at", "updated_at"],
  roles: ["name", "created_at"],
  "membership-plans": ["name", "display_order", "annual_price", "created_at", "updated_at"],
  "membership-plan-benefits": ["display_order", "created_at", "updated_at"],
  "customer-memberships": ["registered_at", "expires_at", "member_number", "status", "created_at", "updated_at"],
  sections: ["title", "section_type", "display_order", "is_active", "created_at", "updated_at"],
  "service-card-types": ["name", "display_order", "created_at", "updated_at"],
};

// ============================================================
// SEARCHABLE FIELDS
// ============================================================
export const SEARCHABLE_FIELDS: Record<string, string[]> = {
  bookings: ["booking_number", "customer_id"],
  customers: ["full_name", "email", "phone"],
  services: ["name", "description"],
  "service-categories": ["name", "description"],
  "menu-items": ["name", "description", "category"],
  "menu-categories": ["name", "description"],
  gallery: ["title", "category", "description"],
  testimonials: ["author_name", "content"],
  "contact-messages": ["full_name", "email", "message"],
  faqs: ["question", "answer", "category"],
  promotions: ["title", "description"],
  "website-pages": ["title", "page_key", "seo_title"],
  profiles: ["full_name", "email"],
  "membership-plans": ["name", "slug", "description"],
  "membership-plan-benefits": ["description"],
  "customer-memberships": ["member_number", "customer_id"],
  sections: ["title", "section_type"],
  "service-card-types": ["name", "slug", "description"],
};

// ============================================================
// FILTERABLE FIELDS
// ============================================================
export const FILTERABLE_FIELDS: Record<string, string[]> = {
  bookings: ["status", "booking_date", "customer_id", "created_by"],
  customers: ["is_active"],
  services: ["category_id", "is_active", "featured", "page_id", "service_card_type_id", "tag", "type"],
  "service-categories": ["is_active"],
  "menu-items": ["category_id", "is_active", "is_featured", "page_id"],
  "menu-categories": ["is_active"],
  gallery: ["is_active", "is_featured", "category", "page_id"],
  testimonials: ["is_featured", "is_active", "page_id"],
  "contact-messages": ["status"],
  faqs: ["is_active", "is_featured", "category", "page_id"],
  promotions: ["is_active"],
  "hero-slides": ["is_active", "page_id"],
  "website-pages": ["is_published", "page_key", "service_cards_enabled", "service_packages_enabled"],
  profiles: ["is_active", "role_id"],
  notifications: ["is_read", "type", "profile_id"],
  "membership-plans": ["is_active"],
  "membership-plan-benefits": ["plan_id", "is_active"],
  "customer-memberships": ["customer_id", "plan_id", "status"],
  sections: ["is_active", "page_id", "section_type", "service_category_id", "service_card_type_id"],
  "service-card-types": ["is_active"],
};

// ============================================================
// FILTER OPERATORS
// ============================================================
export const FILTER_OPERATORS = new Set([
  "eq",
  "neq",
  "lt",
  "lte",
  "gt",
  "gte",
  "like",
  "ilike",
  "in",
]);

// ============================================================
// SORT DIRECTIONS
// ============================================================
export const SORT_DIRECTIONS = new Set(["asc", "desc"]);

// ============================================================
// CONSTRAINT MESSAGES
// ============================================================

/** Known CHECK constraints → safe, user-facing messages (no DB internals). */
export const CONSTRAINT_MESSAGES: Record<string, string> = {
  valid_email: "Please provide a valid email address",
};

/** Known UNIQUE constraints → safe, user-facing messages (no DB internals). */
export const UNIQUE_MESSAGES: Record<string, string> = {
  uq_customers_email: "A customer with this email already exists",
  customers_phone_normalized_unique: "A customer with this phone number already exists",
};
