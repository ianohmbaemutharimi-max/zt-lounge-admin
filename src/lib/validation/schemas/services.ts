import { z } from "zod";

// Service schema - all three roles can access
export const ServiceSchema = z.object({
  name: z.string().min(1, "Service name is required").max(100),
  description: z.string().min(1, "Description is required").max(2000),
  price: z.coerce.number().nonnegative("Price must be positive"),
  duration_minutes: z.number().int().min(1, "Duration must be at least 1 minute"),
  category_id: z.string().uuid().optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  display_order: z.number().int().min(0).default(0),
  requirements: z.array(z.string()).optional(),
  what_to_bring: z.array(z.string()).optional(),
  cancellation_policy: z.string().optional(),
  booking_instructions: z.string().optional(),
  image_url: z.string().url().optional().or(z.literal("")),
  thumbnail_url: z.string().url().optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
  // Content fields
  short_description: z.string().max(500).optional(),
  faqs: z.array(z.object({
    question: z.string().min(1),
    answer: z.string().min(1),
  })).optional(),
  // SEO fields
  seo_title: z.string().max(60).optional(),
  seo_description: z.string().max(160).optional(),
  seo_keywords: z.array(z.string()).optional(),
});

// Service update schema - locked fields removed
export const ServiceUpdateSchema = ServiceSchema.partial().extend({
  // Locked fields that can't be updated directly
  id: z.never().optional(),
  slug: z.never().optional(),
  route: z.never().optional(),
  renderer: z.never().optional(),
  created_at: z.never().optional(),
  updated_at: z.never().optional(),
});

// Service search/filter schema
export const ServiceSearchSchema = z.object({
  search: z.string().optional(),
  filters: z.object({
    is_active: z.boolean().optional(),
    is_featured: z.boolean().optional(),
    category_id: z.string().uuid().optional(),
    price_range: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }).optional(),
    duration_range: z.object({
      min: z.number().int().min(1).optional(),
      max: z.number().int().min(1).optional(),
    }).optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
  sort_by: z.enum(["name", "price", "duration_minutes", "display_order", "created_at"]).optional(),
  sort_direction: z.enum(["asc", "desc"]).default("asc"),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// Service deletion schema (super_admin and admin only, content_manager cannot delete)
export const ServiceDeleteSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().optional(),
});

// Service bulk update schema
export const ServiceBulkUpdateSchema = z.object({
  service_ids: z.array(z.string().uuid()),
  updates: ServiceUpdateSchema.partial(),
});

export type ServiceInput = z.infer<typeof ServiceSchema>;
export type ServiceUpdateInput = z.infer<typeof ServiceUpdateSchema>;
export type ServiceSearchInput = z.infer<typeof ServiceSearchSchema>;
export type ServiceDeleteInput = z.infer<typeof ServiceDeleteSchema>;
export type ServiceBulkUpdateInput = z.infer<typeof ServiceBulkUpdateSchema>;