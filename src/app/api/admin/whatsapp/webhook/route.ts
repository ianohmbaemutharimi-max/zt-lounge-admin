/**
 * WhatsApp Cloud API webhook.
 *
 * GET  /api/admin/whatsapp/webhook   → Meta webhook verification challenge
 * POST /api/admin/whatsapp/webhook   → receive inbound WhatsApp messages
 *
 * Meta sends a GET with hub.verify_token and hub.challenge when you
 * register the webhook URL in the Meta Developer Console. Return the
 * challenge to verify. POSTs carry message events which are stored
 * in inbound_messages (channel=whatsapp).
 *
 * Super-admin gated via withSuperAdminAuth on POST; GET verification
 * is intentionally public (Meta cannot authenticate).
 */

import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getWhatsAppConfig } from "@/lib/integrations/whatsapp/config";

interface WhatsAppConnectionRow {
  id: string;
  phone_number_id: string;
  access_token: string;
}

/** GET → webhook verification (public — Meta calls this) */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");

  const config = getWhatsAppConfig();
  if (!config) {
    return NextResponse.json(
      { error: "WhatsApp integration is not configured" },
      { status: 503 }
    );
  }

  if (mode === "subscribe" && token === config.verifyToken) {
    return new Response(challenge ?? "", { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/** POST → receive inbound messages (super-admin gated for admin-side sends) */
export const POST = withSuperAdminAuth(async (req: NextRequest, _ctx, auth) => {
  void auth; // webhook is server-to-server; auth is a safety gate only

  const config = getWhatsAppConfig();
  if (!config) {
    return NextResponse.json(
      { error: "WhatsApp integration is not configured" },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({} as any));

  // WhatsApp webhook payload structure:
  // { object: "whatsapp_business_account", entry: [{ changes: [{ value: { messages: [...] } }] }] }
  const entries = body?.entry ?? [];
  const messagesToStore: Array<{
    external_id: string;
    from_address: string;
    to_address: string;
    body_text: string | null;
    received_at: string;
    raw_payload: any;
  }> = [];

  for (const entry of entries) {
    const changes = entry?.changes ?? [];
    for (const change of changes) {
      const value = change.value ?? {};
      const messages = value?.messages ?? [];
      const contacts = value?.contacts ?? [];
      const metadata = value?.metadata ?? {};

      const toAddress = metadata?.display_phone_number ?? metadata?.phone_number_id ?? "unknown";

      for (const msg of messages) {
        const bodyText =
          msg.text?.body ??
          msg.image?.caption ??
          msg.document?.caption ??
          msg.audio?.transcript ??
          `[${msg.type}]`;

        messagesToStore.push({
          external_id: msg.id,
          from_address: msg.from ?? "unknown",
          to_address: toAddress,
          body_text: bodyText,
          received_at: new Date(parseInt(msg.timestamp ?? "0", 10) * 1000).toISOString(),
          raw_payload: msg,
        });
      }
    }
  }

  const admin = getSupabaseAdmin();
  let inserted = 0;
  let skipped = 0;

  for (const m of messagesToStore) {
    const { data: existing } = await admin
      .from("inbound_messages")
      .select("id")
      .eq("channel", "whatsapp")
      .eq("external_id", m.external_id)
      .maybeSingle();

    if (existing) {
      skipped++;
      continue;
    }

    const { error } = await (admin.from("inbound_messages") as any).insert({
      channel: "whatsapp",
      external_id: m.external_id,
      from_address: m.from_address,
      to_address: m.to_address,
      subject: null,
      body_text: m.body_text,
      body_html: null,
      received_at: m.received_at,
      raw_payload: m.raw_payload,
    });

    if (error) {
      if (error.code === "23505") {
        skipped++;
        continue;
      }
      console.error("[WHATSAPP-WEBHOOK] insert failed:", error.message);
      continue;
    }

    inserted++;
  }

  // Always return 200 to Meta so they don't redeliver
  return NextResponse.json({ success: true, inserted, skipped });
});