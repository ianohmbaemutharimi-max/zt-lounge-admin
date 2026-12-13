/**
 * Google Business Profile - Sync Types
 * Types for sync operations, configuration, and results
 */

// ============================================================
// Sync Request/Response
// ============================================================

export interface SyncGoogleReviewsRequest {
  connectionId?: string; // Optional - defaults to active connection
}

export interface SyncGoogleReviewsResponse {
  success: boolean;
  syncRunId: string;
  reviews_fetched: number;
  reviews_created: number;
  reviews_updated: number;
  reviews_skipped: number;
  error?: string;
}

export interface GoogleConnectionStatusResponse {
  connected: boolean;
  connection?: {
    id: string;
    location_id: string;
    location_name?: string;
    connected_at: string;
    last_sync_at?: string;
    sync_enabled: boolean;
  };
  lastSyncRun?: {
    id: string;
    status: 'running' | 'completed' | 'failed';
    started_at: string;
    completed_at?: string;
    reviews_fetched: number;
    reviews_created: number;
    reviews_updated: number;
    error_message?: string;
  };
}

// ============================================================
// Sync Options and Results
// ============================================================

export interface SyncOptions {
  maxReviews?: number; // Limit number of reviews to fetch (for testing)
  skipPagination?: boolean; // Fetch only first page
  forceRefresh?: boolean; // Ignore cached tokens
}

export interface ReviewSyncResult {
  reviewId: string;
  action: 'created' | 'updated' | 'skipped';
  error?: string;
}

export interface SyncResult {
  success: boolean;
  syncRunId: string;
  totalFetched: number;
  results: ReviewSyncResult[];
  error?: string;
}

// ============================================================
// Configuration
// ============================================================

export interface EnvironmentConfig {
  googleClientId: string;
  googleClientSecret: string;
  googleRedirectUri: string;
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
}

/**
 * Type guard to check if environment config is valid
 */
export function isValidEnvironmentConfig(
  config: Partial<EnvironmentConfig>
): config is EnvironmentConfig {
  return !!(
    config.googleClientId &&
    config.googleClientSecret &&
    config.googleRedirectUri &&
    config.supabaseUrl &&
    config.supabaseServiceRoleKey
  );
}

// ============================================================
// Error Types
// ============================================================

export class GoogleIntegrationError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'GoogleIntegrationError';
  }
}

export enum GoogleErrorCode {
  OAUTH_FAILED = 'OAUTH_FAILED',
  TOKEN_REFRESH_FAILED = 'TOKEN_REFRESH_FAILED',
  API_REQUEST_FAILED = 'API_REQUEST_FAILED',
  INVALID_CONFIGURATION = 'INVALID_CONFIGURATION',
  NO_CONNECTION = 'NO_CONNECTION',
  SYNC_FAILED = 'SYNC_FAILED',
  MAPPING_FAILED = 'MAPPING_FAILED',
  DATABASE_ERROR = 'DATABASE_ERROR',
}
