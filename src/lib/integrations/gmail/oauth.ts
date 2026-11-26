/**
 * SERVER-ONLY Gmail OAuth helpers.
 *
 * Builds the Google consent URL and exchanges an authorization code for
 * access + refresh tokens. Tokens are returned to the caller (the route)
 * which is responsible for storing them server-side in gmail_connections.
 */

import { randomBytes } from "crypto";
import {
  GMAIL_AUTH_BASE,
  GMAIL_TOKEN_URL,
  GMAIL_SCOPES,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
} from "./config";

export interface AuthorizationUrlOptions {
  state: string;
  prompt?: string;
}

export function buildAuthorizationUrl(config: {
  clientId: string;
  redirectUri: string;
}, opts: AuthorizationUrlOptions): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: GMAIL_SCOPES,
    response_type: "code",
    access_type: "offline",
    prompt: opts.prompt ?? "consent",
    state: opts.state,
    include_granted_scopes: "true",
  });
  return `${GMAIL_AUTH_BASE}?${params.toString()}`;
}

export interface TokenExchangeResult {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

export async function exchangeAuthorizationCode(
  code: string,
  config: { clientId: string; clientSecret: string; redirectUri: string }
): Promise<TokenExchangeResult> {
  const body = new URLSearchParams({
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    grant_type: "authorization_code",
  });

  const res = await fetch(GMAIL_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gmail token exchange failed: ${res.status} ${text}`);
  }

  const data = (await res.json()) as TokenExchangeResult;
  return data;
}

/** Re-exported for route use (cookie name + TTL). */
export { OAUTH_STATE_COOKIE, OAUTH_STATE_TTL_SECONDS };