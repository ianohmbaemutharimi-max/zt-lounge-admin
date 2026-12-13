/**
 * Google Business Profile OAuth - Module Exports
 * 
 * Central export point for all OAuth functionality.
 */

// Configuration
export {
  getOAuthConfig,
  getSupabaseServiceClient,
} from './config';

// Authorization Flow
export {
  generateAuthorizationUrl,
  exchangeCodeForTokens,
  refreshAccessToken,
} from './auth-flow';

// Account & Location Discovery
export {
  fetchGoogleAccounts,
  fetchGoogleLocations,
  resolveAccountAndLocation,
} from './discovery';

// Connection Management
export {
  storeConnection,
  getActiveConnection,
  getValidAccessToken,
  disconnectConnection,
} from './connection';

