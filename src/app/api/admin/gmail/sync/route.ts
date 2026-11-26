/**
 * Gmail sync — fetch recent messages and store them in inbound_messages.
 *
 * POST /api/admin/gmail/sync
 *
 * Super-admin gated. Loads the stored Gmail connection, refreshes the access
 * token if needed, lists recent messages, fetches each message, and inserts
 * new ones into inbound_messages (deduplicated by channel + external_id).
 *
 * Safe to call repeatedly — already-synced messages are skipped via the
 * unique index on (channel, external_id).
 */

import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  getValidAccessToken,
  listMessages,
  getMessage,
  decodeBody,
  getHeader,
} from "@/lib/integrations/gmail/client";
import { getGmailConfig } from "@/lib/integrations/gmail/config";

interface GmailConnectionRow {
  id: string;
  refresh_token: string;
  access_token: string;
  token_expires_at: string | null;
}

function asConnectionRow(row: unknown): GmailConnectionRow | null {
  return (row ?? null) as GmailConnectionRow | null;
}

export const dynamic = "force-dynamic";

export const POST = withSuperAdminAuth(async (_req, _ctx, auth) => {
  const admin = getSupabaseAdmin();

  // 1. Load the connection row (tokens) via service-role client
  const { data: rawConn, error: connErr } = await admin
    .from("gmail_connections")
    .select("refresh_token, access_token, token_expires_at")
    .eq("sync_enabled", true)
    .order("connected_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (connErr || !rawConn) {
    return NextResponse.json(
      { error: "No active Gmail connection — connect first" },
      { status: 401 }
    );
  }

  const conn = asConnectionRow(rawConn);
  if (!conn?.refresh_token) {
    return NextResponse.json(
      { error: "Gmail connection has no refresh token — reconnect" },
      { status: 401 }
    );
  }

  const config = getGmailConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Gmail integration is not configured" },
      { status: 503 }
    );
  }

  try {
    // 2. Get a valid access token (refresh if expired)
    const accessToken = await getValidAccessToken({
      config: {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
      },
      accessToken: conn.access_token,
      tokenExpiresAt: conn.token_expires_at ?? new Date(0).toISOString(),
      refreshToken: conn.refresh_token,
    });

    // 3. List recent messages (unread + inbox, last 24h default)
    const summaries = await listMessages(accessToken, {
      maxResults: 50,
      query: "in:inbox newer_than:1d",
    });

    let inserted = 0;
    let skipped = 0;

    for (const summary of summaries) {
      // Check if already synced
      const { data: existing } = await admin
        .from("inbound_messages")
        .select("id")
        .eq("channel", "gmail")
        .eq("external_id", summary.id)
        .maybeSingle();

      if (existing) {
        skipped++;
        continue;
      }

      // 4. Fetch full message
      const msg = await getMessage(accessToken, summary.id);

      // Extract headers
      const headers = msg.payload?.headers;
      const fromHeader = getHeader(headers, "From");
      const toHeader = getHeader(headers, "To");
      const subjectHeader = getHeader(headers, "Subject");
      const dateHeader = getHeader(headers, "Date");

      // Extract body (prefer plain text, fall back to HTML)
      let bodyText = "";
      let bodyHtml = "";

      function walkParts(
        parts: Array<{ mimeType: string; body?: { data?: string }; parts?: Array<{ mimeType: string; body?: { data?: string } }> }> | undefined
      ) {
        if (!parts) return;
        for (const part of parts) {
          if (part.mimeType === "text/plain" && part.body?.data) {
            bodyText = decodeBody(part.body.data);
          } else if (part.mimeType === "text/html" && part.body?.data) {
            bodyHtml = decodeBody(part.body.data);
          }
          if (part.parts) walkParts(part.parts);
        }
      }

      walkParts(msg.payload?.parts);

      // Fallback: top-level body
      if (!bodyText && msg.payload?.body?.data) {
        bodyText = decodeBody(msg.payload.body.data);
      }

      const receivedAt = msg.internalDate
        ? new Date(parseInt(msg.internalDate, 10)).toISOString()
        : new Date().toISOString();

      // 5. Insert into inbound_messages (table not in generated types — cast as any)
      const { error: insertErr } = await (admin.from("inbound_messages") as any).insert({
        channel: "gmail",
        external_id: msg.id,
        thread_id: msg.threadId,
        from_address: fromHeader ?? "unknown",
        to_address: toHeader ?? "unknown",
        subject: subjectHeader ?? null,
        body_text: bodyText || null,
        body_html: bodyHtml || null,
        received_at: receivedAt,
        raw_payload: {
          id: msg.id,
          threadId: msg.threadId,
          snippet: msg.snippet,
          internalDate: msg.internalDate,
        },
      });

      if (insertErr) {
        // Duplicate race — ignore, already handled by unique index
        if (insertErr.code === "23505") {
          skipped++;
          continue;
        }
        console.error("[GMAIL-SYNC] insert failed:", insertErr.message);
        continue;
      }

      inserted++;
    }

    // 6. Update last_sync_at (table not in generated types — cast as any)
    await (admin.from("gmail_connections") as any)
      .update({ last_sync_at: new Date().toISOString() })
      .eq("id", conn.id);

    return NextResponse.json({
      success: true,
      inserted,
      skipped,
      total: summaries.length,
    });
  } catch (e) {
    console.error("[GMAIL-SYNC] unexpected error:", e);
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "Gmail sync failed",
      },
      { status: 500 }
    );
  }
});