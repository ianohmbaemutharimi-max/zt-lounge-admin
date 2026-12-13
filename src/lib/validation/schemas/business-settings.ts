import { z } from "zod";

// Business settings schema - admin+ can write, anon can read
export const BusinessSettingsSchema = z.object({
  business_name: z.string().min(1, "Business name is required").max(100),
  business_email: z.string().email("Valid business email is required"),
  business_phone: z.string().min(1, "Business phone is required"),
  business_address: z.string().min(1, "Business address is required"),
  business_city: z.string().min(1, "City is required"),
  business_state: z.string().min(1, "State is required"),
  business_postal_code: z.string().min(1, "Postal code is required"),
  business_country: z.string().min(1, "Country is required").default("USA"),
  logo_url: z.string().url().optional().or(z.literal("")),
  favicon_url: z.string().url().optional().or(z.literal("")),
  description: z.string().optional(),
  mission_statement: z.string().optional(),
  operating_hours: z.string().optional(),
  booking_instructions: z.string().optional(),
  cancellation_policy: z.string().optional(),
  privacy_policy: z.string().optional(),
  terms_of_service: z.string().optional(),
  social_links: z.object({
    facebook: z.string().url().optional(),
    instagram: z.string().url().optional(),
    twitter: z.string().url().optional(),
    linkedin: z.string().url().optional(),
  }).optional(),
  contact_email: z.string().email().optional(),
  contact_phone: z.string().optional(),
  website_url: z.string().url().optional(),
  is_active: z.boolean().default(true),
});

// Business settings update schema - same as create since it's a single row
export const BusinessSettingsUpdateSchema = BusinessSettingsSchema.partial();

// Schema for creating business settings (first time setup)
export const BusinessSettingsCreateSchema = BusinessSettingsSchema.extend({
  id: z.number().optional(), // Auto-incremented
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export type BusinessSettingsInput = z.infer<typeof BusinessSettingsSchema>;
export type BusinessSettingsUpdateInput = z.infer<typeof BusinessSettingsUpdateSchema>;
export type BusinessSettingsCreateInput = z.infer<typeof BusinessSettingsCreateSchema>;