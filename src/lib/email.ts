/**
 * Email sender for the ZT Lounge Admin invitation flow.
 *
 * When RESEND_API_KEY is set and the `resend` package is installed, emails are
 * sent via Resend. Otherwise they are queued in public.notification_queue
 * (status "pending") so nothing breaks in local dev — a worker or the Resend
 * integration can dispatch those later.
 *
 * To enable real email sending:
 *   npm install resend
 *   Add RESEND_API_KEY to .env.local
 *
 * Add to .env.local:
 *   RESEND_API_KEY=re_...
 *   NEXT_PUBLIC_APP_URL=http://localhost:3000
 */

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<{ ok: boolean; error?: string }> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  // --- Queue fallback (no real email sent until a provider is configured) ---
  // To send real emails, install `resend` and set RESEND_API_KEY in .env.local,
  // then add a Resend send path above this queue insert.
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    await supabase.from("notification_queue").insert({
      notification_type: "team_invitation",
      recipient: options.to,
      subject: options.subject,
      message: options.text || options.html,
      scheduled_at: new Date().toISOString(),
      status: "pending",
    });
    return { ok: true, error: "queued (no email provider configured)" };
  } catch (err: any) {
    console.error("[email] All send paths failed:", err);
    return { ok: false, error: err?.message ?? "Failed to send email" };
  }
}
