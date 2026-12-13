/**
 * Google Business Profile - OAuth Types
 * OAuth configuration, tokens, and authentication flow types
 */

// ============================================================
// OAuth Configuration
// ============================================================

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GoogleOAuthTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number; // Seconds until expiration (typically 3600)
  scope: string;
  token_type: 'Bearer';
}

export interface GoogleOAuthError {
  error: string;
  error_description?: string;
}

// ============================================================
// OAuth Callback Types
// ============================================================

export interface GoogleCallbackQuery {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
}

export interface ConnectGoogleRequest {
  // No body needed - generates OAuth URL
}

export interface ConnectGoogleResponse {
  authUrl: string;
  state: string; // CSRF protection token
}

export interface GoogleCallbackSuccessResponse {
  success: true;
  connectionId: string;
  locationId: string;
  locationName?: string;
}

export interface GoogleCallbackErrorResponse {
  success: false;
  error: string;
  error_description?: string;
}
