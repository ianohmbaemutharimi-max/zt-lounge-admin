/**
 * Google Business Profile - API Types
 * Types for Google Business Profile API responses
 */

// ============================================================
// Star Rating
// ============================================================

/**
 * Star rating enum from Google Business Profile API
 * Maps to 1-5 integer in our testimonials table
 */
export enum GoogleStarRating {
  ONE = 'ONE',
  TWO = 'TWO',
  THREE = 'THREE',
  FOUR = 'FOUR',
  FIVE = 'FIVE',
}

// ============================================================
// Review Types
// ============================================================

export interface GoogleReviewer {
  profilePhotoUrl?: string;
  displayName: string;
  isAnonymous: boolean;
}

export interface GoogleReviewReply {
  comment: string;
  updateTime: string; // ISO 8601 timestamp
}

/**
 * Complete Google review structure from API response
 * Resource name format: "accounts/{accountId}/locations/{locationId}/reviews/{reviewId}"
 */
export interface GoogleReview {
  name: string; // Full resource name
  reviewId: string;
  reviewer: GoogleReviewer;
  starRating: GoogleStarRating;
  comment?: string;
  createTime: string; // ISO 8601 timestamp
  updateTime: string; // ISO 8601 timestamp
  reviewReply?: GoogleReviewReply;
}

export interface GoogleReviewsListResponse {
  reviews?: GoogleReview[];
  nextPageToken?: string;
  totalSize?: number;
}

// ============================================================
// Location and Account Types
// ============================================================

export interface GoogleLocation {
  name: string; // Resource name: "locations/{locationId}"
  locationName?: string; // Human-readable name
  title?: string;
  phoneNumbers?: {
    primaryPhone?: string;
  };
  websiteUri?: string;
}

export interface GoogleAccount {
  name: string; // Resource name: "accounts/{accountId}"
  accountName?: string;
  type?: string;
  role?: string;
}
