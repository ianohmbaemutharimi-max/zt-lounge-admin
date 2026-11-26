/**
 * Gmail OAuth — step 2: callback from Google consent.
 *
 * GET /api/admin/gmail/oauth/callback?code=...&state=...
 *
 * Verifies the CSRF state cookie, exchanges the authorization code for
 * access + refresh tokens, fetches the Gmail profile (email address),
 * and upserts a row into gmail_connections. Tokens never leave the server.
 *
 * On success redirects to /dashboard/external-inbox with a success flag.
 * On failure redirects with an error flag.
 */

import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  getGmailConfig,
  GMAIL_ENV_VARS,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
} from "@/lib/integrations/gmail/config";
import { exchangeAuthorizationCode } from "@/lib/integrations/gmail/oauth";
import { getProfile } from "@/lib/integrations/gmail/client";

export const GET = withSuperAdminAuth(async (req: NextRequest, _ctx, auth) => {
  const params = req.nextUrl.searchParams;
  const oauthError = params.get("error");
  const code = params.get("code");
  const state = params.get("state");

  // ---- failure paths: clear state cookie and redirect with error ----
  const fail = (message: string, status: number = 400) => {
    const response = NextResponse.redirect(
      `/dashboard/external-inbox?error=${encodeURIComponent(message)}`,
      302
    );
    response.cookies.set(OAUTH_STATE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: "/",
    });
    return response;
  };

  if (oauthError) return fail(`Google consent declined: ${oauthError}`);
  if (!code) return fail("Missing authorization code");
  if (!state) return fail("Missing OAuth state");

  // Verify state cookie (CSRF protection)
  const cookieState = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
  if (!cookieState || cookieState !== state) {
    return fail("OAuth state mismatch — please try connecting again");
  }

  const config = getGmailConfig();
  if (!config) {
    return fail("Gmail integration is not configured", 503);
  }

  try {
    // 1. Exchange code for tokens
    const tokens = await exchangeAuthorizationCode(code, {
      clientId: config.clientId,
      clientSecret: config.clientSecret,
      redirectUri: config.redirectUri,
    });

    if (!tokens.refresh_token) {
      return fail(
        "No refresh token issued. Make sure you selected 'consent' (not 'select account') and try again.",
        400
      );
    }

    // 2. Get the connected Gmail address
    const profile = await getProfile(tokens.access_token);

    // 3. Compute token expiry
    const tokenExpiresAt = new Date(
      Date.now() + tokens.expires_in * 1000
    ).toISOString();

    // 4. Upsert connection row — one row per admin, replace on re-connect
    const admin = getSupabaseAdmin();
    const connectedBy = auth.user.id;

    const { error: deleteError } = await admin
      .from("gmail_connections")
      .delete();

    if (deleteError) {
      console.error("[GMAIL-CALLBACK] cleanup failed:", deleteError.message);
      return fail("Failed to prepare connection storage", 500);
    }

    const { error: insertError } = await (admin.from("gmail_connections") as any).insert({
      refresh_token: tokens.refresh_token,
      access_token: tokens.access_token,
      token_expires_at: tokenExpiresAt,
      email_address: profile.emailAddress,
      connected_by: connectedBy,
      connected_at: new Date().toISOString(),
    });

    if (insertError) {
      console.error("[GMAIL-CALLBACK] insert failed:", insertError.message);
      return fail("Failed to store Gmail connection", 500);
    }

    // 5. Clear state cookie and redirect to dashboard
    const response = NextResponse.redirect(
      "/dashboard/external-inbox?connected=gmail",
      302
    );
    response.cookies.set(OAUTH_STATE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: "/",
    });
    return response;
  } catch (e) {
    console.error("[GMAIL-CALLBACK] unexpected error:", e);
    return fail(
      e instanceof Error ? e.message : "Gmail connection failed",
      500
    );
  }
});