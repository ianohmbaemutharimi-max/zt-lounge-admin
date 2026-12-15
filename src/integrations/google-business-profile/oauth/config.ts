/**
 * Google Business Profile OAuth - Configuration Module
 * 
 * Environment configuration and Supabase client setup.
 * NO hard-coded credentials.
 */

import { createClient } from '@supabase/supabase-js';
import {
  GoogleOAuthConfig,
  GoogleIntegrationError,
  GoogleErrorCode,
  isValidEnvironmentConfig,
} from '../types';

/**
 * Get OAuth configuration from environment variables
 * Validates all required variables are present
 * @throws {GoogleIntegrationError} if configuration is invalid
 */
export function getOAuthConfig(): GoogleOAuthConfig {
  const config = {
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
    googleRedirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  if (!isValidEnvironmentConfig(config)) {
    throw new GoogleIntegrationError(
      'Missing required environment variables for Google OAuth',
      GoogleErrorCode.INVALID_CONFIGURATION,
      {
        missing: Object.entries(config)
          .filter(([_, value]) => !value)
          .map(([key]) => key),
      }
    );
  }

  return {
    clientId: config.googleClientId,
    clientSecret: config.googleClientSecret,
    redirectUri: config.googleRedirectUri,
  };
}

/**
 * Get Supabase service role client for server-side operations
 * NEVER expose service_role key to browser
 */
export function getSupabaseServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new GoogleIntegrationError(
      'Supabase configuration missing',
      GoogleErrorCode.INVALID_CONFIGURATION
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
