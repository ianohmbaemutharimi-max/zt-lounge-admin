import { z } from "zod";

// Customer schema - admin and super_admin only
export const CustomerSchema = z.object({
  full_name: z.string().min(1, "Full name is required").max(100),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone number is required"),
  phone_country_code: z.string().default("1"),
  date_of_birth: z.string().date().optional(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postal_code: z.string().optional(),
  country: z.string().optional().default("USA"),
  notes: z.string().optional(),
  is_active: z.boolean().default(true),
  tags: z.array(z.string()).optional(),
  preferred_contact_method: z.enum(["email", "phone", "sms"]).optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  emergency_contact_relationship: z.string().optional(),
  membership_status: z.enum(["active", "inactive", "expired", "suspended"]).default("inactive"),
  member_since: z.string().datetime().optional(),
  last_booking_date: z.string().datetime().optional(),
  total_bookings: z.number().int().min(0).default(0),
  total_spent: z.coerce.number().nonnegative().default(0),
  avatar_url: z.string().url().optional().or(z.literal("")),
  preferences: z.object({
    communication: z.enum(["email", "sms", "none"]).optional(),
    marketing_emails: z.boolean().default(false),
    appointment_reminders: z.boolean().default(true),
    special_offers: z.boolean().default(false),
  }).optional(),
});

// Customer update schema
export const CustomerUpdateSchema = CustomerSchema.partial().extend({
  // Locked fields that can't be updated directly
  id: z.never().optional(),
  user_id: z.never().optional(),
  created_at: z.never().optional(),
  updated_at: z.never().optional(),
});

// Customer search/filter schema
export const CustomerSearchSchema = z.object({
  search: z.string().optional(),
  filters: z.object({
    is_active: z.boolean().optional(),
    membership_status: z.enum(["active", "inactive", "expired", "suspended"]).optional(),
    has_bookings: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
  sort_by: z.enum(["full_name", "email", "created_at", "last_booking_date", "total_spent"]).optional(),
  sort_direction: z.enum(["asc", "desc"]).default("asc"),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// Customer deletion schema (admin and super_admin)
export const CustomerDeleteSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().optional(),
  cancel_future_bookings: z.boolean().default(true),
});

export type CustomerInput = z.infer<typeof CustomerSchema>;
export type CustomerUpdateInput = z.infer<typeof CustomerUpdateSchema>;
export type CustomerSearchInput = z.infer<typeof CustomerSearchSchema>;
export type CustomerDeleteInput = z.infer<typeof CustomerDeleteSchema>;