/**
 * Google Business Profile - Types Index
 * Re-exports all types for backward compatibility
 */

// OAuth types
export type {
  GoogleOAuthConfig,
  GoogleOAuthTokenResponse,
  GoogleOAuthError,
  GoogleCallbackQuery,
  ConnectGoogleRequest,
  ConnectGoogleResponse,
  GoogleCallbackSuccessResponse,
  GoogleCallbackErrorResponse,
} from './oauth';

// API types
export {
  GoogleStarRating,
  type GoogleReviewer,
  type GoogleReviewReply,
  type GoogleReview,
  type GoogleReviewsListResponse,
  type GoogleLocation,
  type GoogleAccount,
} from './api';

// Database types
export type {
  GoogleConnection,
  GoogleReviewSyncRun,
  Testimonial,
  GoogleReviewMapperInput,
  MappedTestimonial,
} from './database';

// Sync types
export {
  GoogleIntegrationError,
  GoogleErrorCode,
  isValidEnvironmentConfig,
  type SyncGoogleReviewsRequest,
  type SyncGoogleReviewsResponse,
  type GoogleConnectionStatusResponse,
  type SyncOptions,
  type ReviewSyncResult,
  type SyncResult,
  type EnvironmentConfig,
} from './sync';
