/**
 * Inbound messages — admin message list surface.
 *
 * GET /api/admin/inbound-messages   → token-free message list (newest first)
 *
 * Super-admin gated. Returns messages from both Gmail and WhatsApp channels.
 * Pagination via ?limit= and ?offset= query params.
 */

import { NextRequest, NextResponse } from "next/server";
import { withSuperAdminAuth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export const GET = withSuperAdminAuth(async (req: NextRequest, _ctx, auth) => {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "50", 10), 100);
  const offset = parseInt(searchParams.get("offset") ?? "0", 10);

  const { data, error } = await auth.supabase
    .from("inbound_messages")
    .select("id, channel, external_id, thread_id, from_address, to_address, subject, body_text, body_html, received_at, is_read, created_at")
    .order("received_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("[INBOUND-MESSAGES] list failed:", error.message);
    return NextResponse.json(
      { error: "Failed to load inbound messages" },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: data ?? [] });
});