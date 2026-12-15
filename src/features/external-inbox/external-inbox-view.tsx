"use client";

/**
 * External Inbox — client view.
 *
 * Connection state: not-connected → connected → syncing → messages listed.
 * Tokens are NEVER sent to the client — only connection metadata.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Phone,
  RefreshCw,
  Check,
  TriangleAlert,
  ExternalLink,
} from "lucide-react";
import {
  Card,
  Button,
  Badge,
  Spinner,
} from "@/components/ui";
import { PageLayout } from "@/components/page-layout";

interface Connection {
  id: string;
  email_address: string | null;
  phone_number_id: string | null;
  from_number: string | null;
  sync_enabled: boolean | null;
  connected_at: string | null;
  last_sync_at: string | null;
  last_message_at: string | null;
}

interface Message {
  id: string;
  channel: "gmail" | "whatsapp";
  external_id: string;
  thread_id: string | null;
  from_address: string;
  to_address: string;
  subject: string | null;
  body_text: string | null;
  body_html: string | null;
  received_at: string;
  is_read: boolean;
}

interface Notice {
  tone: "ok" | "err";
  text: string;
}

function timeAgo(iso: string | null): string {
  if (!iso) return "never";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function channelLabel(channel: string): string {
  return channel === "gmail" ? "Gmail" : "WhatsApp";
}

function channelIcon(channel: string) {
  return channel === "gmail" ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />;
}

export function ExternalInboxView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read one-shot notice from query string (?connected=gmail, ?error=...)
  const urlConnected = searchParams.get("connected");
  const urlError = searchParams.get("error");

  const [gmailConn, setGmailConn] = useState<Connection | null | undefined>(undefined);
  const [whatsappConn, setWhatsappConn] = useState<Connection | null | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Show one-shot notice from URL, then clear it
  useEffect(() => {
    if (urlConnected === "gmail") {
      setNotice({ tone: "ok", text: "Gmail connected successfully" });
      router.push("/dashboard/external-inbox", { scroll: false });
    } else if (urlError) {
      setNotice({ tone: "err", text: urlError });
      router.push("/dashboard/external-inbox", { scroll: false });
    }
  }, [urlConnected, urlError, router]);

  const load = useCallback(async () => {
    try {
      const [gRes, wRes, mRes] = await Promise.all([
        fetch("/api/admin/gmail/connections"),
        fetch("/api/admin/whatsapp/connections"),
        fetch("/api/admin/inbound-messages"),
      ]);

      if (gRes.ok) {
        const gBody = await gRes.json();
        setGmailConn((gBody.data ?? [])[0] ?? null);
      } else {
        setGmailConn(null);
      }

      if (wRes.ok) {
        const wBody = await wRes.json();
        setWhatsappConn((wBody.data ?? [])[0] ?? null);
      } else {
        setWhatsappConn(null);
      }

      if (mRes.ok) {
        const mBody = await mRes.json();
        setMessages((mBody.data ?? []) as Message[]);
      } else {
        setMessages([]);
      }
    } catch (e) {
      console.error("[EXTERNAL-INBOX] load failed:", e);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConnectGmail = () => {
    router.push("/api/admin/gmail/oauth/start", { scroll: false });
  };

  const handleDisconnectGmail = async () => {
    setBusy("disconnect-gmail");
    try {
      const res = await fetch("/api/admin/gmail/connections", { method: "DELETE" });
      if (res.ok) {
        setGmailConn(null);
        setNotice({ tone: "ok", text: "Gmail disconnected" });
      } else {
        const body = await res.json().catch(() => ({}));
        setNotice({ tone: "err", text: body.error ?? "Failed to disconnect Gmail" });
      }
    } catch (e) {
      setNotice({ tone: "err", text: e instanceof Error ? e.message : "Disconnect failed" });
    } finally {
      setBusy(null);
    }
  };

  const handleDisconnectWhatsapp = async () => {
    setBusy("disconnect-whatsapp");
    try {
      const res = await fetch("/api/admin/whatsapp/connections", { method: "DELETE" });
      if (res.ok) {
        setWhatsappConn(null);
        setNotice({ tone: "ok", text: "WhatsApp disconnected" });
      } else {
        const body = await res.json().catch(() => ({}));
        setNotice({ tone: "err", text: body.error ?? "Failed to disconnect WhatsApp" });
      }
    } catch (e) {
      setNotice({ tone: "err", text: e instanceof Error ? e.message : "Disconnect failed" });
    } finally {
      setBusy(null);
    }
  };

  const handleSyncGmail = async () => {
    setBusy("sync-gmail");
    try {
      const res = await fetch("/api/admin/gmail/sync", { method: "POST" });
      if (res.ok) {
        const body = await res.json();
        setNotice({
          tone: "ok",
          text: `Synced ${body.inserted} new message${body.inserted !== 1 ? "s" : ""} (${body.skipped} already known)`,
        });
        load();
      } else {
        const b = await res.json().catch(() => ({}));
        setNotice({ tone: "err", text: b.error ?? "Gmail sync failed" });
      }
    } catch (e) {
      setNotice({ tone: "err", text: e instanceof Error ? e.message : "Sync failed" });
    } finally {
      setBusy(null);
    }
  };

  const handleConnectWhatsapp = async () => {
    setBusy("connect-whatsapp");
    try {
      const res = await fetch("/api/admin/whatsapp/connections", {
        method: "POST",
      });
      if (res.ok) {
        setWhatsappConn({} as Connection);
        setNotice({ tone: "ok", text: "WhatsApp connected" });
        load();
      } else {
        const body = await res.json().catch(() => ({}));
        setNotice({ tone: "err", text: body.error ?? "Failed to connect WhatsApp" });
      }
    } catch (e) {
      setNotice({ tone: "err", text: e instanceof Error ? e.message : "Connect failed" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <PageLayout
      title="External Inbox"
      subtitle="Connect Gmail and WhatsApp so customer messages appear here."
    >
      <div className="space-y-6">

      {/* One-shot notice */}
      {notice && (
        <Card className="p-4">
          <div className="flex items-start gap-3">
            {notice.tone === "ok" ? (
              <Check className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <TriangleAlert className="h-5 w-5 text-rose-400 shrink-0" />
            )}
            <span className={notice.tone === "ok" ? "text-emerald-300" : "text-rose-300"}>
              {notice.text}
            </span>
          </div>
        </Card>
      )}

      {/* Connections */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Gmail card */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-gold" />
              <h2 className="text-base font-semibold text-white">Gmail</h2>
            </div>
            {gmailConn ? (
              <Badge status="ok">Connected</Badge>
            ) : (
              <Badge status="err">Not connected</Badge>
            )}
          </div>

          {gmailConn ? (
            <>
              <div className="space-y-2 text-sm text-muted mb-4">
                <div className="flex justify-between">
                  <span>Account</span>
                  <span className="text-stone-100 truncate max-w-xs">{gmailConn.email_address}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last sync</span>
                  <span className="text-stone-100">{timeAgo(gmailConn.last_sync_at)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={handleSyncGmail}
                  disabled={busy === "sync-gmail"}
                  className="flex-1"
                >
                  {busy === "sync-gmail" ? (
                    <>
                      <Spinner label="Syncing…" /> Syncing…
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" /> Sync Gmail
                    </>
                  )}
                </Button>
                <Button
                  variant="danger"
                  onClick={handleDisconnectGmail}
                  disabled={busy === "disconnect-gmail"}
                >
                  {busy === "disconnect-gmail" ? "Disconnecting…" : "Disconnect"}
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">
                Connect your Gmail account to import inbound emails into the admin inbox.
              </p>
              <Button
                onClick={handleConnectGmail}
                disabled={busy === "connect-gmail"}
                className="w-full"
              >
                <Mail className="h-4 w-4" /> Connect Gmail
              </Button>
            </div>
          )}
        </Card>

        {/* WhatsApp card */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-gold" />
              <h2 className="text-base font-semibold text-white">WhatsApp</h2>
            </div>
            {whatsappConn ? (
              <Badge status="ok">Connected</Badge>
            ) : (
              <Badge status="err">Not connected</Badge>
            )}
          </div>

          {whatsappConn ? (
            <>
              <div className="space-y-2 text-sm text-muted mb-4">
                <div className="flex justify-between">
                  <span>Phone number ID</span>
                  <span className="text-stone-100 truncate max-w-xs">{whatsappConn.phone_number_id}</span>
                </div>
                <div className="flex justify-between">
                  <span>From number</span>
                  <span className="text-stone-100">{whatsappConn.from_number ?? "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last message</span>
                  <span className="text-stone-100">{timeAgo(whatsappConn.last_message_at)}</span>
                </div>
              </div>
              <Button
                variant="danger"
                onClick={handleDisconnectWhatsapp}
                disabled={busy === "disconnect-whatsapp"}
              >
                {busy === "disconnect-whatsapp" ? "Disconnecting…" : "Disconnect"}
              </Button>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">
                Connect WhatsApp Cloud API to receive customer messages. Requires
                WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID and
                WHATSAPP_VERIFY_TOKEN env vars.
              </p>
              <Button
                onClick={handleConnectWhatsapp}
                disabled={busy === "connect-whatsapp"}
                className="w-full"
              >
                <Phone className="h-4 w-4" /> Connect WhatsApp
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Messages list */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Recent Messages</h2>
          <p className="text-xs text-muted">Newest first · {messages.length} total</p>
        </div>

        {messages.length === 0 ? (
          <p className="text-sm text-muted">
            No messages synced yet. Connect Gmail and click "Sync Gmail".
          </p>
        ) : (
          <div className="space-y-3">
            {messages.slice(0, 20).map((m) => (
              <div
                key={m.external_id}
                className={`flex items-start gap-3 p-3 rounded-xl border ${
                  m.is_read ? "border-edge bg-panel-2" : "border-gold/30 bg-gold/5"
                }`}
              >
                <div className="flex items-center gap-2">
                  {channelIcon(m.channel)}
                  <Badge
                    status={m.channel === "gmail" ? "ok" : "err"}
                  >
                    {channelLabel(m.channel)}
                  </Badge>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-stone-100 truncate">
                      {m.from_address}
                    </span>
                    <span className="text-xs text-muted">{timeAgo(m.received_at)}</span>
                  </div>
                  {m.subject && (
                    <p className="text-sm text-stone-200 truncate mt-0.5">
                      {m.subject}
                    </p>
                  )}
                  <p className="text-sm text-stone-400 truncate mt-1 line-clamp-2">
                    {m.body_text ?? "(no text body)"}
                  </p>
                </div>
                <ExternalLink
                  className="h-4 w-4 text-muted shrink-0"
                  href={`/dashboard/messages`}
                />
              </div>
            ))}
            {messages.length > 20 && (
              <p className="text-sm text-muted mt-2">
                {messages.length - 20} more messages…
              </p>
            )}
          </div>
        )}
      </Card>
      </div>
    </PageLayout>
  );
}