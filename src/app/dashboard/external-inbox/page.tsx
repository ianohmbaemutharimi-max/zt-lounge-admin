import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/server";
import { ExternalInboxView } from "@/features/external-inbox/external-inbox-view";

/**
 * External Inbox — Gmail + WhatsApp connection surface.
 *
 * Simple "connect button" path: admin clicks Connect → OAuth starts → tokens
 * stored server-side → messages sync into inbound_messages → visible here.
 *
 * super_admin only: it administers external credentials.
 */
export default async function ExternalInboxPage() {
  const auth = await requireSuperAdmin();

  if (!auth.ok) {
    redirect("/dashboard");
  }

  return <ExternalInboxView />;
}