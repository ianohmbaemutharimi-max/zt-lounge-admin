/**
 * WhatsApp connections — admin connection-state surface.
 *
 * GET    /api/admin/whatsapp/connections   → token-free status list
 * POST   /api/admin/whatsapp/connections   → store server-configured
 *                                            credentials (from env vars)
 * DELETE /api/admin/whatsapp/connections   → disconnect
 *
 * Super-admin gated. Returns connection STATUS only — never tokens.
 */

import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getWhatsAppConfig } from "@/lib/integrations/whatsapp/config";

interface WhatsAppConnectionRow {
  id: string;
  phone_number_id: string;
  access_token: string;
  webhook_verify_token: string;
  from_number: string | null;
  sync_enabled: boolean | null;
  connected_at: string | null;
  last_message_at: string | null;
}

function asConnectionRow(row: unknown): WhatsAppConnectionRow | null {
  return (row ?? null) as WhatsAppConnectionRow | null;
}

/** Token-free projection. */
const TOKEN_FREE_COLUMNS =
  "id, phone_number_id, from_number, sync_enabled, connected_at, last_message_at";

export const dynamic = "force-dynamic";

export const GET = withSuperAdminAuth(async (_req, _ctx, auth) => {
  const { data, error } = await auth.supabase
    .from("whatsapp_connections")
    .select(TOKEN_FREE_COLUMNS)
    .order("connected_at", { ascending: false });

  if (error) {
    console.error("[WHATSAPP-CONNECTIONS] list failed:", error.message);
    return NextResponse.json(
      { error: "Failed to load WhatsApp connections" },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: data ?? [] });
});

/** POST → store server-configured WhatsApp credentials into the DB.
 *  WhatsApp Cloud API uses permanent tokens (no OAuth), so "connecting"
 *  means copying the configured env-var credentials into whatsapp_connections. */
export const POST = withSuperAdminAuth(async (_req, _ctx, auth) => {
  const config = getWhatsAppConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          "WhatsApp integration is not configured. Set WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_VERIFY_TOKEN env vars.",
      },
      { status: 503 }
    );
  }

  const admin = getSupabaseAdmin();
  const connectedBy = auth.user.id;

  // Replace any existing connection (one row per admin)
  const { error: deleteError } = await (admin
    .from("whatsapp_connections") as any)
    .delete();

  if (deleteError) {
    console.error("[WHATSAPP-CONNECTIONS] cleanup failed:", deleteError.message);
    return NextResponse.json(
      { error: "Failed to prepare connection storage" },
      { status: 500 }
    );
  }

  const { error: insertError } = await (admin
    .from("whatsapp_connections") as any)
    .insert({
      phone_number_id: config.phoneNumberId,
      access_token: config.accessToken,
      webhook_verify_token: config.verifyToken,
      connected_by: connectedBy,
      connected_at: new Date().toISOString(),
    });

  if (insertError) {
    console.error("[WHATSAPP-CONNECTIONS] insert failed:", insertError.message);
    return NextResponse.json(
      { error: "Failed to store WhatsApp connection" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
});

export const DELETE = withSuperAdminAuth(async (_req, _ctx, auth) => {
  const { error } = await auth.supabase.from("whatsapp_connections").delete();

  if (error) {
    console.error("[WHATSAPP-CONNECTIONS] disconnect failed:", error.message);
    return NextResponse.json(
      { error: "Failed to disconnect WhatsApp" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
});