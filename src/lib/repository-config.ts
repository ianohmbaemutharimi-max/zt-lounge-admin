// ============================================================
// REPOSITORY CONFIGURATION
// ============================================================
// Field allowlists, immutable fields, and resource-specific configurations

// ============================================================
// IMMUTABLE FIELDS — always stripped from client input
// ============================================================
export const IMMUTABLE_FIELDS = new Set([
  "id",
  "created_at",
  "updated_at",
  "created_by",
  "uploaded_by",
  "during",
  "is_approved",
  "role_id",
  "booking_number",
]);

// ============================================================
// SENSITIVE FIELDS — never returned in API responses
// ============================================================
export const SENSITIVE_FIELDS = new Set([
  "ip_address",
  "user_agent",
  "old_data",
  "new_data",
  "content_hash",
  "internal_notes",
  "cancellation_reason",
  "password_hash",
  "secret",
  "api_key",
]);

// ============================================================
// RESPONSE ALLOWLISTS
// ============================================================
export const RESPONSE_ALLOWLISTS: Record<string, string[]> = {
  roles: ["id", "name", "description", "created_at"],
  profiles: ["id", "full_name", "phone", "avatar_url", "is_active", "created_at", "updated_at"],
  business_settings: ["id", "business_name", "email", "phone", "address", "google_maps_url", "whatsapp", "facebook", "instagram", "opening_hours", "logo_url", "logo_media_id", "logo_light_media_id", "favicon_media_id", "tagline", "currency", "city", "country", "latitude", "longitude", "google_reviews_url", "postal_code", "address_region", "created_at", "updated_at"],
  website_pages: ["id", "page_key", "title", "subtitle", "content", "seo_title", "seo_description", "service_cards_enabled", "service_packages_enabled", "updated_by", "created_at", "updated_at"],
  hero_slides: ["id", "page_id", "badge", "title", "highlight", "subtitle", "media_id", "buttons", "display_order", "is_active", "created_at", "updated_at", "alt_text", "cta_text", "cta_link"],
  services: ["id", "category_id", "name", "slug", "description", "duration_minutes", "price", "image_url", "media_id", "featured", "is_active", "created_at", "updated_at", "alt_text", "tag", "href", "service_card_type_id", "display_order", "page_id", "icon"],
  nav_cards: ["id", "page_id", "category_id", "name", "slug", "description", "tag", "icon", "href", "media_id", "featured", "is_active", "display_order", "service_card_type_id", "created_at", "updated_at", "created_by", "updated_by"],
  info_cards: ["id", "page_id", "category_id", "name", "slug", "description", "tag", "icon", "media_id", "featured", "is_active", "display_order", "service_card_type_id", "created_at", "updated_at"],
  package_cards: ["id", "page_id", "category_id", "name", "slug", "description", "tag", "icon", "media_id", "featured", "is_active", "display_order", "price", "unit", "currency", "price_status", "price_label", "price_note", "service_card_type_id", "created_at", "updated_at", "created_by", "updated_by"],
  service_categories: ["id", "name", "slug", "description", "icon", "display_order", "is_active", "created_at", "updated_at"],
  menu_items: ["id", "page_id", "category_id", "name", "description", "price", "media_id", "display_order", "is_active", "slug", "alt_text", "category", "type", "is_featured"],
  customers: ["full_name", "phone", "email", "source", "is_active"],
  bookings: ["id", "booking_number", "customer_id", "service_category_id", "profile_id", "booking_date", "start_time", "end_time", "guests", "status", "special_requests", "guest_name", "guest_phone", "guest_email", "created_by", "created_at", "updated_at"],
  booking_notes: ["id", "booking_id", "author_id", "note", "is_private", "created_at"],
  booking_history: ["id", "booking_id", "changed_by", "previous_status", "new_status", "remarks", "created_at"],
  notifications: ["id", "profile_id", "booking_id", "entity_type", "entity_id", "title", "message", "type", "is_read", "read_at", "created_at"],
  activity_logs: ["id", "profile_id", "action", "table_name", "record_id", "created_at"],
  gallery: ["id", "title", "description", "media_id", "category", "alt_text", "display_order", "is_featured", "is_active", "page_id"],
  testimonials: ["id", "page_id", "author_name", "rating", "is_active", "is_featured", "media_id", "created_at", "updated_at", "display_order", "source_provider"],
  contact_messages: ["id", "full_name", "phone", "email", "subject", "message", "status", "replied_at"],
  media_assets: ["id", "public_url", "file_name", "mime_type", "file_size", "width", "height", "alt_text", "category", "created_at", "updated_at", "is_active", "display_id", "page_id"],
  faqs: ["id", "question", "answer", "display_order", "is_active", "page_id"],
  promotions: ["id", "title", "description", "discount_percent", "start_date", "end_date", "is_active", "page_id", "media_id", "show_on_homepage", "display_order"],
  membership_plans: ["id", "name", "slug", "description", "annual_price", "registration_fee", "media_id", "display_order", "is_active", "cta_text", "cta_link", "created_at", "updated_at", "updated_by"],
  membership_plan_benefits: ["id", "plan_id", "description", "display_order", "is_active", "created_at", "updated_at"],
  customer_memberships: ["id", "customer_id", "plan_id", "member_number", "status", "registered_at", "expires_at", "annual_price_snapshot", "registration_fee_snapshot", "notes", "created_at", "updated_at"],
  system_settings: ["id", "booking_buffer_minutes", "max_booking_days", "created_at", "updated_at"],
  sections: [
    "id",
    "page_id",
    "section_type",
    "section_type_id",
    "title",
    "content",
    "display_order",
    "is_active",
    "config",
    "anchor",
    "service_category_id",
    "service_card_type_id",
    "display_all_service_categories",
    "service_card_types_filter",
    "service_display_mode",
    "created_at",
    "updated_at",
  ],
  "service-card-types": [
    "id",
    "name",
    "slug",
    "description",
    "display_order",
    "is_active",
    "created_at",
    "updated_at",
  ],
};

// ============================================================
// WRITABLE FIELD ALLOWLISTS
// Canonical-only writes (F-4): the legacy image columns
// (image_url on hero_slides/services/menu_items/gallery and
// banner_image on promotions) are deliberately absent so no
// client can write the shadow fallback columns the renderers
// treat as legacy. RESPONSE_ALLOWLISTS still expose them
// (reads untouched) until the column-cleanup loop.
// ============================================================
export const WRITABLE_FIELDS: Record<string, string[]> = {
  roles: ["name", "description"],
  profiles: ["full_name", "phone", "avatar_url", "is_active"],
  business_settings: ["business_name", "email", "phone", "address", "google_maps_url", "whatsapp", "facebook", "instagram", "opening_hours", "logo_url", "tagline", "currency", "city", "country", "latitude", "longitude", "google_reviews_url", "postal_code", "address_region"],
  website_pages: ["page_key", "title", "subtitle", "content", "seo_title", "seo_description", "service_cards_enabled", "service_packages_enabled", "updated_by"],
  hero_slides: ["page_id", "badge", "title", "highlight", "subtitle", "media_id", "buttons", "display_order", "is_active", "alt_text", "cta_text", "cta_link"],
  services: ["category_id", "name", "slug", "description", "duration_minutes", "price", "image_url", "media_id", "featured", "is_active", "alt_text", "tag", "href", "service_card_type_id", "display_order", "page_id", "icon"],
  nav_cards: ["page_id", "category_id", "name", "slug", "description", "tag", "icon", "href", "media_id", "featured", "is_active", "display_order", "service_card_type_id"],
  info_cards: ["page_id", "category_id", "name", "slug", "description", "tag", "icon", "media_id", "featured", "is_active", "display_order", "service_card_type_id", "service_id", "service_category_id"],
  package_cards: ["page_id", "category_id", "name", "slug", "description", "tag", "icon", "media_id", "featured", "is_active", "display_order", "price", "service_card_type_id", "service_id", "service_category_id", "currency", "price_status"],
  service_categories: ["name", "slug", "description", "icon", "display_order", "is_active", "page_id"],
  menu_items: ["page_id", "category_id", "name", "description", "price", "media_id", "display_order", "is_active", "slug", "alt_text", "category", "type", "is_featured", "created_by", "updated_by"],
  menu_categories: ["name", "slug", "description", "display_order", "is_active", "created_by", "updated_by"],
  customers: ["full_name", "phone", "email", "is_active"],
  bookings: ["booking_number", "customer_id", "service_category_id", "profile_id", "booking_date", "start_time", "end_time", "guests", "status", "special_requests", "guest_name", "guest_phone", "guest_email", "created_by"],
  booking_notes: ["booking_id", "author_id", "note", "is_private"],
  booking_history: ["booking_id", "changed_by", "previous_status", "new_status", "remarks"],
  notifications: ["booking_id", "title", "message", "type", "is_read", "read_at", "entity_type", "entity_id"],
  activity_logs: ["profile_id", "action", "table_name", "record_id"],
  gallery: ["title", "description", "media_id", "category", "alt_text", "display_order", "is_featured", "is_active", "uploaded_by", "type", "page_id"],
  testimonials: ["author_name", "content", "rating", "is_active", "is_featured", "media_id", "display_order", "page_id"],
  contact_messages: ["full_name", "phone", "email", "subject", "message", "status", "replied_at"],
  faqs: ["question", "answer", "display_order", "is_active", "page_id"],
  promotions: ["title", "description", "discount_percent", "start_date", "end_date", "is_active", "page_id", "media_id", "show_on_homepage", "display_order"],
  media_assets: ["alt_text", "category"],
  business_closures: ["closure_date", "title", "reason", "affects_online_booking", "is_closed", "created_by"],
  membership_plans: ["name", "slug", "description", "annual_price", "registration_fee", "media_id", "display_order", "is_active", "cta_text", "cta_link", "updated_by"],
  membership_plan_benefits: ["plan_id", "description", "display_order", "is_active"],
  customer_memberships: ["customer_id", "plan_id", "status", "notes"],
  system_settings: ["booking_buffer_minutes", "max_booking_days"],
  branding: ["brand_name", "tagline", "mission", "vision", "primary_color", "secondary_color", "accent_color", "color_palette", "primary_font", "secondary_font", "font_config", "social_media_assets", "logo_usage_rules", "color_usage_rules", "typography_rules", "is_active", "version", "created_by", "updated_by"],
  "branding-assets": ["branding_id", "asset_type_id", "media_id", "name", "is_active"],
  sections: [
    "page_id",
    "section_type",
    "title",
    "content",
    "display_order",
    "is_active",
    "config",
    "anchor",
    "service_category_id",
    "service_card_type_id",
    "display_all_service_categories",
    "service_card_types_filter",
    "service_display_mode",
  ],
  "service-card-types": [
    "name",
    "slug",
    "description",
    "display_order",
    "is_active",
  ],
};
