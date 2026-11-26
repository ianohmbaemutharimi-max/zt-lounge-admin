/**
 * Gmail connections — admin connection-state surface.
 *
 * GET    /api/admin/gmail/connections   → token-free status list
 * DELETE /api/admin/gmail/connections   → disconnect (destroys tokens)
 *
 * Super-admin gated. Returns connection STATUS only — never tokens.
 */

import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";

/**
 * Type shim: generated Supabase client types do not include gmail_connections.
 */
interface GmailConnectionRow {
  id: string;
  refresh_token: string;
  access_token: string;
  token_expires_at: string | null;
  email_address: string | null;
  sync_enabled: boolean | null;
  connected_at: string | null;
  last_sync_at: string | null;
}

function asConnectionRow(row: unknown): GmailConnectionRow | null {
  return (row ?? null) as GmailConnectionRow | null;
}

/** Token-free projection — never include refresh_token/access_token. */
const TOKEN_FREE_COLUMNS =
  "id, email_address, sync_enabled, connected_at, last_sync_at";

export const dynamic = "force-dynamic";

export const GET = withSuperAdminAuth(async (_req, _ctx, auth) => {
  const { data, error } = await auth.supabase
    .from("gmail_connections")
    .select(TOKEN_FREE_COLUMNS)
    .order("connected_at", { ascending: false });

  if (error) {
    console.error("[GMAIL-CONNECTIONS] list failed:", error.message);
    return NextResponse.json(
      { error: "Failed to load Gmail connections" },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: data ?? [] });
});

/** DELETE → disconnect. Destroys the stored tokens. */
export const DELETE = withSuperAdminAuth(async (_req, _ctx, auth) => {
  const { error } = await auth.supabase.from("gmail_connections").delete();

  if (error) {
    console.error("[GMAIL-CONNECTIONS] disconnect failed:", error.message);
    return NextResponse.json(
      { error: "Failed to disconnect Gmail" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
});