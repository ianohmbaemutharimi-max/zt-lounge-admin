/**
 * Google Business Profile OAuth - Connection Management Module
 * 
 * Database operations for storing and managing Google connections.
 * Handles connection storage, retrieval, token refresh, and disconnection.
 */

import {
  GoogleOAuthTokenResponse,
  GoogleConnection,
  GoogleIntegrationError,
  GoogleErrorCode,
} from '../types';
import { getSupabaseServiceClient } from './config';
import { refreshAccessToken } from './auth-flow';
import { resolveAccountAndLocation } from './discovery';

/**
 * Store Google connection in database
 * @param tokens OAuth tokens from Google
 * @param userId User ID who connected
 * @returns Created connection record
 */
export async function storeConnection(
  tokens: GoogleOAuthTokenResponse,
  userId: string
): Promise<GoogleConnection> {
  const supabase = getSupabaseServiceClient();

  // Resolve account and location dynamically (NOT hard-coded)
  const { accountId, locationId, locationName } =
    await resolveAccountAndLocation(tokens.access_token);

  // Calculate token expiration
  const expiresAt = new Date();
  expiresAt.setSeconds(expiresAt.getSeconds() + tokens.expires_in);

  // Store connection in database (tokens encrypted at rest by Supabase)
  const connectionData = {
    refresh_token: tokens.refresh_token,
    access_token: tokens.access_token,
    token_expires_at: expiresAt.toISOString(),
    google_account_id: accountId,
    google_location_id: locationId,
    google_location_name: locationName,
    connected_by: userId,
    sync_enabled: true,
  };

  const { data, error } = await supabase
    .from('google_connections')
    .insert(connectionData)
    .select()
    .single();

  if (error) {
    throw new GoogleIntegrationError(
      `Failed to store connection: ${error.message}`,
      GoogleErrorCode.DATABASE_ERROR,
      { error }
    );
  }

  return data as GoogleConnection;
}

/**
 * Get active Google connection from database
 * @returns Active connection or null
 */
export async function getActiveConnection(): Promise<GoogleConnection | null> {
  const supabase = getSupabaseServiceClient();

  const { data, error } = await supabase
    .from('google_connections')
    .select('*')
    .eq('sync_enabled', true)
    .order('connected_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new GoogleIntegrationError(
      `Failed to fetch connection: ${error.message}`,
      GoogleErrorCode.DATABASE_ERROR,
      { error }
    );
  }

  return data as GoogleConnection | null;
}

/**
 * Get valid access token (refreshes if expired)
 * @param connection Google connection record
 * @returns Valid access token
 */
export async function getValidAccessToken(
  connection: GoogleConnection
): Promise<string> {
  const now = new Date();
  const expiresAt = connection.token_expires_at
    ? new Date(connection.token_expires_at)
    : null;

  // Check if token is expired or will expire in next 5 minutes
  const needsRefresh =
    !expiresAt || expiresAt.getTime() - now.getTime() < 5 * 60 * 1000;

  if (!needsRefresh && connection.access_token) {
    return connection.access_token;
  }

  // Refresh token
  const refreshed = await refreshAccessToken(connection.refresh_token);

  // Update connection in database
  const supabase = getSupabaseServiceClient();
  const newExpiresAt = new Date();
  newExpiresAt.setSeconds(newExpiresAt.getSeconds() + refreshed.expires_in);

  const { error } = await supabase
    .from('google_connections')
    .update({
      access_token: refreshed.access_token,
      token_expires_at: newExpiresAt.toISOString(),
    })
    .eq('id', connection.id);

  if (error) {
    throw new GoogleIntegrationError(
      `Failed to update connection: ${error.message}`,
      GoogleErrorCode.DATABASE_ERROR,
      { error }
    );
  }

  return refreshed.access_token;
}

/**
 * Disconnect Google connection (disable sync, optionally delete)
 * @param connectionId Connection ID to disconnect
 * @param deleteConnection Whether to delete the connection record
 */
export async function disconnectConnection(
  connectionId: string,
  deleteConnection: boolean = false
): Promise<void> {
  const supabase = getSupabaseServiceClient();

  if (deleteConnection) {
    const { error } = await supabase
      .from('google_connections')
      .delete()
      .eq('id', connectionId);

    if (error) {
      throw new GoogleIntegrationError(
        `Failed to delete connection: ${error.message}`,
        GoogleErrorCode.DATABASE_ERROR,
        { error }
      );
    }
  } else {
    const { error } = await supabase
      .from('google_connections')
      .update({ sync_enabled: false })
      .eq('id', connectionId);

    if (error) {
      throw new GoogleIntegrationError(
        `Failed to disable connection: ${error.message}`,
        GoogleErrorCode.DATABASE_ERROR,
        { error }
      );
    }
  }
}
