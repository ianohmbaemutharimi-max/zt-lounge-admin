/**
 * Google Business Profile OAuth - Account & Location Discovery Module
 * 
 * Fetches Google Business Profile accounts and locations after OAuth.
 * Resolves account/location IDs dynamically (NOT hard-coded).
 */

import {
  GoogleAccount,
  GoogleLocation,
  GoogleIntegrationError,
  GoogleErrorCode,
} from '../types';

/**
 * Fetch user's Google Business Profile accounts
 * @param accessToken OAuth access token
 * @returns Array of Google accounts
 */
export async function fetchGoogleAccounts(
  accessToken: string
): Promise<GoogleAccount[]> {
  try {
    const response = await fetch(
      'https://mybusinessaccountmanagement.googleapis.com/v1/accounts',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch accounts: ${response.statusText}`);
    }

    const data = await response.json();
    return data.accounts || [];
  } catch (error) {
    throw new GoogleIntegrationError(
      `Failed to fetch Google accounts: ${error instanceof Error ? error.message : 'Unknown error'}`,
      GoogleErrorCode.API_REQUEST_FAILED,
      { originalError: error }
    );
  }
}

/**
 * Fetch locations for a Google Business Profile account
 * @param accessToken OAuth access token
 * @param accountId Google account ID (e.g., "accounts/123456")
 * @returns Array of locations
 */
export async function fetchGoogleLocations(
  accessToken: string,
  accountId: string
): Promise<GoogleLocation[]> {
  try {
    const response = await fetch(
      `https://mybusinessbusinessinformation.googleapis.com/v1/${accountId}/locations`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch locations: ${response.statusText}`);
    }

    const data = await response.json();
    return data.locations || [];
  } catch (error) {
    throw new GoogleIntegrationError(
      `Failed to fetch Google locations: ${error instanceof Error ? error.message : 'Unknown error'}`,
      GoogleErrorCode.API_REQUEST_FAILED,
      { originalError: error }
    );
  }
}

/**
 * Resolve Google account and location after OAuth
 * Automatically selects first account and location if only one exists
 * @param accessToken OAuth access token
 * @returns Resolved account and location IDs
 */
export async function resolveAccountAndLocation(
  accessToken: string
): Promise<{
  accountId: string;
  locationId: string;
  locationName?: string;
}> {
  // Fetch accounts
  const accounts = await fetchGoogleAccounts(accessToken);

  if (accounts.length === 0) {
    throw new GoogleIntegrationError(
      'No Google Business Profile accounts found for this user',
      GoogleErrorCode.NO_CONNECTION
    );
  }

  // Use first account (in single-business deployment, should only be one)
  const account = accounts[0];
  const accountId = account.name; // e.g., "accounts/123456"

  // Fetch locations for this account
  const locations = await fetchGoogleLocations(accessToken, accountId);

  if (locations.length === 0) {
    throw new GoogleIntegrationError(
      'No locations found for this Google Business Profile account',
      GoogleErrorCode.NO_CONNECTION
    );
  }

  // Use first location (in single-business deployment, should only be one)
  const location = locations[0];
  const locationId = location.name; // e.g., "locations/987654"

  return {
    accountId,
    locationId,
    locationName: location.title || location.locationName,
  };
}
