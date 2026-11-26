/**
 * Gmail OAuth — step 1: start the consent flow.
 *
 * GET /api/admin/gmail/oauth/start
 *
 * Super-admin gated. Redirects the admin's browser to Google's consent
 * screen with Gmail read + send scopes, offline access (refresh token),
 * and a single-use CSRF state cookie.
 *
 * If Gmail is not configured (missing env vars), returns 503 with
 * variable NAMES only — never values.
 */

import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { withSuperAdminAuth } from "@/lib/auth/server";
import {
  getGmailConfig,
  GMAIL_ENV_VARS,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
} from "@/lib/integrations/gmail/config";
import { buildAuthorizationUrl } from "@/lib/integrations/gmail/oauth";

export const GET = withSuperAdminAuth(async (_req: NextRequest, _ctx, auth) => {
  void auth;
  const config = getGmailConfig();

  if (!config) {
    return NextResponse.json(
      {
        error: "Gmail integration is not configured",
        requiredEnvVars: GMAIL_ENV_VARS,
      },
      { status: 503 }
    );
  }

  const state = randomBytes(32).toString("hex");

  const consentUrl = buildAuthorizationUrl(config, {
    state,
    prompt: "consent",
  });

  const response = NextResponse.redirect(consentUrl, 302);
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: OAUTH_STATE_TTL_SECONDS,
    path: "/",
  });
  return response;
});