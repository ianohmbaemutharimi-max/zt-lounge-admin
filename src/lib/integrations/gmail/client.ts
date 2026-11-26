/**
 * SERVER-ONLY Gmail API client.
 *
 * Refreshes access tokens using stored refresh tokens, lists recent
 * messages, and fetches message bodies. All tokens stay server-side.
 */

import { GMAIL_API_BASE, GMAIL_TOKEN_URL } from "./config";

export interface GmailMessageSummary {
  id: string;
  threadId: string;
}

export interface GmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  payload?: {
    headers?: Array<{ name: string; value: string }>;
    parts?: Array<{
      mimeType: string;
      body?: { data?: string; attachmentId?: string };
    }>;
    body?: { data?: string };
  };
  internalDate?: string;
}

/** Refresh an access token using a stored refresh token. */
export async function refreshAccessToken(
  config: { clientId: string; clientSecret: string },
  refreshToken: string
): Promise<{ access_token: string; expires_in: number }> {
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch(GMAIL_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gmail token refresh failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  return {
    access_token: data.access_token as string,
    expires_in: data.expires_in as number,
  };
}

/** Get a valid access token, refreshing if needed. The caller passes the
 *  current access token + expiry and the refresh token. Returns a fresh token. */
export async function getValidAccessToken({
  config,
  accessToken,
  tokenExpiresAt,
  refreshToken,
}: {
  config: { clientId: string; clientSecret: string };
  accessToken: string;
  tokenExpiresAt: string;
  refreshToken: string;
}): Promise<string> {
  const expiresAt = new Date(tokenExpiresAt).getTime();
  const now = Date.now();
  // Refresh if token expires in less than 5 minutes
  if (expiresAt - now > 5 * 60 * 1000) {
    return accessToken;
  }
  const refreshed = await refreshAccessToken(config, refreshToken);
  return refreshed.access_token;
}

/** List message IDs from the user's Gmail inbox (maxResults default 20). */
export async function listMessages(
  accessToken: string,
  { maxResults = 20, query = "" }: { maxResults?: number; query?: string } = {}
): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({
    maxResults: String(maxResults),
    q: query,
  });
  const res = await fetch(
    `${GMAIL_API_BASE}/users/me/messages?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gmail list messages failed: ${res.status} ${text}`);
  }
  const data = await res.json();
  return (data.messages as GmailMessageSummary[] | undefined) ?? [];
}

/** Get a single message by ID (format=metadata gives headers + snippet). */
export async function getMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  const res = await fetch(
    `${GMAIL_API_BASE}/users/me/messages/${messageId}?format=metadata`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gmail get message failed: ${res.status} ${text}`);
  }
  return (await res.json()) as GmailMessage;
}

/** Get the connected user's profile (email address). */
export async function getProfile(accessToken: string): Promise<{ emailAddress: string }> {
  const res = await fetch(`${GMAIL_API_BASE}/users/me/profile`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gmail get profile failed: ${res.status} ${text}`);
  }
  return (await res.json()) as { emailAddress: string };
}

/** Decode a base64url-encoded Gmail body part. */
export function decodeBody(data?: string): string {
  if (!data) return "";
  try {
    return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(
      "utf-8"
    );
  } catch {
    return "";
  }
}

/** Extract header value by name (case-insensitive). */
export function getHeader(
  headers: Array<{ name: string; value: string }> | undefined,
  name: string
): string | null {
  if (!headers) return null;
  const found = headers.find((h) => h.name.toLowerCase() === name.toLowerCase());
  return found ? found.value : null;
}