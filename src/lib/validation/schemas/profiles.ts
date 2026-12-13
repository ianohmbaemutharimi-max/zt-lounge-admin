import { z } from "zod";

// Basic profile schema without locked fields
export const ProfileSchema = z.object({
  full_name: z.string().min(1, "Full name is required").max(100),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  bio: z.string().optional(),
  avatar_url: z.string().url().optional().or(z.literal("")),
  is_active: z.boolean().default(true),
});

// Profile update schema (users can update their own profile)
export const ProfileUpdateSchema = ProfileSchema.partial().extend({
  // Users can't change their own role or is_active status
  role_id: z.never().optional(), // Locked field
  is_active: z.never().optional(), // Locked field
});

// Super admin profile management schema
export const ProfileAdminSchema = ProfileSchema.extend({
  role_id: z.string().min(1, "Role is required"), // Only super_admin can change role
});

// Schema for profile creation (super_admin only)
export const ProfileCreateSchema = ProfileAdminSchema.extend({
  user_id: z.string().uuid(), // Internal field, set by system
});

// Schema for profile deletion (super_admin only)
export const ProfileDeleteSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().optional(), // Optional deletion reason
});

export type ProfileInput = z.infer<typeof ProfileSchema>;
export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;
export type ProfileAdminInput = z.infer<typeof ProfileAdminSchema>;
export type ProfileCreateInput = z.infer<typeof ProfileCreateSchema>;
export type ProfileDeleteInput = z.infer<typeof ProfileDeleteSchema>;