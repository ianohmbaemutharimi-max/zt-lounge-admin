/**
 * Google Business Profile - Database Types
 * Database models for Supabase tables
 */

import type { GoogleReview } from './api';

// ============================================================
// Connection Model
// ============================================================

/**
 * Google connection record stored in database
 * Contains OAuth tokens and business-specific Google identifiers
 * NO hard-coded credentials - all runtime data
 */
export interface GoogleConnection {
  id: string;
  refresh_token: string; // Encrypted at rest, server-side only
  access_token?: string; // Short-lived, refreshed automatically
  token_expires_at?: string; // ISO 8601 timestamp
  google_account_id?: string; // Resolved after OAuth, NOT hard-coded
  google_location_id: string; // Resolved after OAuth, NOT hard-coded
  google_location_name?: string; // Human-readable location name
  connected_at: string;
  connected_by?: string; // User ID who connected
  last_sync_at?: string;
  sync_enabled: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================
// Sync Run Model
// ============================================================

/**
 * Sync run record for observability
 * Tracks each sync execution with statistics and errors
 */
export interface GoogleReviewSyncRun {
  id: string;
  connection_id: string;
  started_at: string;
  completed_at?: string;
  status: 'running' | 'completed' | 'failed';
  reviews_fetched: number;
  reviews_created: number;
  reviews_updated: number;
  reviews_skipped: number;
  error_message?: string;
  error_details?: Record<string, unknown>;
  triggered_by?: string; // User ID who triggered sync
  created_at: string;
}

// ============================================================
// Testimonial Model
// ============================================================

/**
 * Enhanced testimonial type with Google integration fields
 * Extends existing testimonials table schema
 */
export interface Testimonial {
  id: string;
  customer_name: string;
  comment: string;
  rating: number; // 1-5
  image_url?: string;
  occupation?: string;
  is_featured: boolean;
  approved?: boolean; // Legacy field
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  display_order: number;
  page_id?: string;
  
  // Google integration fields (new in migration 033)
  source: 'manual' | 'google';
  external_id?: string; // Google review ID
  external_url?: string; // Link to Google review
  author_photo_url?: string; // Google reviewer avatar
  reviewed_at?: string; // Original Google review timestamp
  last_synced_at?: string; // Last sync timestamp
  
  // Generated columns (for UI compatibility)
  customername?: string;
  content?: string;
  isfeatured?: boolean;
  createdat?: string;
  is_approved?: boolean;
}

// ============================================================
// Mapper Types
// ============================================================

export interface GoogleReviewMapperInput {
  review: GoogleReview;
  connectionId: string;
}

/**
 * Output from mapper - ready to insert/update in testimonials table
 * Always includes status='pending' and is_featured=false
 */
export interface MappedTestimonial {
  customer_name: string;
  comment: string;
  rating: number; // Converted from GoogleStarRating to 1-5
  image_url?: string;
  source: 'google';
  external_id: string;
  external_url: string;
  author_photo_url?: string;
  reviewed_at: string;
  last_synced_at: string;
  status: 'pending'; // ALWAYS pending, never auto-approve
  is_featured: false; // ALWAYS false initially
  approved: false; // Legacy field
}
