/**
 * Google Business Profile OAuth - Authorization Flow Module
 * 
 * Implements OAuth 2.0 Authorization Code Flow.
 * Handles authorization URL generation, code exchange, and token refresh.
 */

import {
  GoogleOAuthTokenResponse,
  GoogleOAuthError,
  GoogleIntegrationError,
  GoogleErrorCode,
} from '../types';
import { getOAuthConfig } from './config';

const GOOGLE_OAUTH_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_BUSINESS_PROFILE_SCOPE = 'https://www.googleapis.com/auth/business.manage';

/**
 * Generate OAuth authorization URL to redirect user to Google consent screen
 * @param state CSRF protection token (should be stored in session)
 * @returns Authorization URL for user redirection
 */
export function generateAuthorizationUrl(state: string): string {
  const config = getOAuthConfig();

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: GOOGLE_BUSINESS_PROFILE_SCOPE,
    access_type: 'offline', // Request refresh token
    prompt: 'consent', // Force consent screen to get refresh token
    state: state, // CSRF protection
  });

  return `${GOOGLE_OAUTH_AUTHORIZE_URL}?${params.toString()}`;
}

/**
 * Exchange authorization code for OAuth tokens
 * @param code Authorization code from Google callback
 * @returns OAuth tokens (access_token and refresh_token)
 * @throws {GoogleIntegrationError} if token exchange fails
 */
export async function exchangeCodeForTokens(
  code: string
): Promise<GoogleOAuthTokenResponse> {
  const config = getOAuthConfig();

  const body = new URLSearchParams({
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    grant_type: 'authorization_code',
  });

  try {
    const response = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as GoogleOAuthError;
      throw new GoogleIntegrationError(
        `OAuth token exchange failed: ${error.error_description || error.error}`,
        GoogleErrorCode.OAUTH_FAILED,
        { response: data }
      );
    }

    const tokenResponse = data as GoogleOAuthTokenResponse;

    // Validate we got a refresh token (required for long-term access)
    if (!tokenResponse.refresh_token) {
      throw new GoogleIntegrationError(
        'No refresh token received. User may need to revoke previous access and reconnect.',
        GoogleErrorCode.OAUTH_FAILED,
        { response: tokenResponse }
      );
    }

    return tokenResponse;
  } catch (error) {
    if (error instanceof GoogleIntegrationError) {
      throw error;
    }
    throw new GoogleIntegrationError(
      `Failed to exchange authorization code: ${error instanceof Error ? error.message : 'Unknown error'}`,
      GoogleErrorCode.OAUTH_FAILED,
      { originalError: error }
    );
  }
}

/**
 * Refresh access token using refresh token
 * @param refreshToken Refresh token from database
 * @returns New access token and expiration
 * @throws {GoogleIntegrationError} if refresh fails
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<Pick<GoogleOAuthTokenResponse, 'access_token' | 'expires_in'>> {
  const config = getOAuthConfig();

  const body = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: 'refresh_token',
  });

  try {
    const response = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as GoogleOAuthError;
      throw new GoogleIntegrationError(
        `Token refresh failed: ${error.error_description || error.error}`,
        GoogleErrorCode.TOKEN_REFRESH_FAILED,
        { response: data }
      );
    }

    return {
      access_token: data.access_token,
      expires_in: data.expires_in,
    };
  } catch (error) {
    if (error instanceof GoogleIntegrationError) {
      throw error;
    }
    throw new GoogleIntegrationError(
      `Failed to refresh access token: ${error instanceof Error ? error.message : 'Unknown error'}`,
      GoogleErrorCode.TOKEN_REFRESH_FAILED,
      { originalError: error }
    );
  }
}
