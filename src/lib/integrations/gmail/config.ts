/**
 * SERVER-ONLY Gmail integration configuration.
 *
 * Reads the required server-side environment variables and reports
 * configuration readiness without ever exposing secret values.
 *
 * Required env vars:
 *   GMAIL_CLIENT_ID        — Google Cloud OAuth client ID
 *   GMAIL_CLIENT_SECRET    — Google Cloud OAuth client secret
 *   GMAIL_REDIRECT_URI     — e.g. https://your-app.com/api/admin/gmail/oauth/callback
 *
 * No secret value is ever logged or returned by this module.
 */

export interface GmailConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export const GMAIL_ENV_VARS = [
  "GMAIL_CLIENT_ID",
  "GMAIL_CLIENT_SECRET",
  "GMAIL_REDIRECT_URI",
] as const;

const PLACEHOLDER_PATTERN = /^(|env_.*PLACEHOLDER|<[^>]*>|changeme|your[-_].*)$/i;

function readEnv(name: string): string {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (PLACEHOLDER_PATTERN.test(trimmed)) return "";
  return trimmed;
}

export function getGmailConfig(): GmailConfig | null {
  const clientId = readEnv("GMAIL_CLIENT_ID");
  const clientSecret = readEnv("GMAIL_CLIENT_SECRET");
  const redirectUri = readEnv("GMAIL_REDIRECT_URI");
  if (!clientId || !clientSecret || !redirectUri) return null;
  return { clientId, clientSecret, redirectUri };
}

export function isGmailConfigured(): boolean {
  return getGmailConfig() !== null;
}

export const OAUTH_STATE_COOKIE = "gmail_oauth_state";
export const OAUTH_STATE_TTL_SECONDS = 600; // 10 minutes

export class GmailNotConfiguredError extends Error {
  constructor() {
    super(
      "Gmail integration is not configured. Required server env vars: " +
        GMAIL_ENV_VARS.join(", ")
    );
    this.name = "GmailNotConfiguredError";
  }
}

/** Gmail API scopes: read messages, send replies */
export const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
].join(" ");

export const GMAIL_AUTH_BASE = "https://accounts.google.com/o/oauth2/v2/auth";
export const GMAIL_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1";