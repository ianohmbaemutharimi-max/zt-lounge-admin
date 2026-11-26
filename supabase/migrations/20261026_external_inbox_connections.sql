-- ============================================================================
-- ZT LOUNGE — EXTERNAL INBOX CONNECTIONS (Gmail + WhatsApp)
-- Simple "connect button" surface: admin OAuth-connects Gmail/WhatsApp,
-- tokens stored server-side, messages synced into inbound_messages.
-- ============================================================================

BEGIN;
SET search_path = public;

-- ---------------------------------------------------------------------------
-- 1) gmail_connections — stored Gmail OAuth refresh/access tokens (server only)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gmail_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  refresh_token text NOT NULL,
  access_token text NOT NULL,
  token_expires_at timestamptz NOT NULL,
  email_address text,
  sync_enabled boolean NOT NULL DEFAULT true,
  connected_by uuid,
  connected_at timestamptz DEFAULT now(),
  last_sync_at timestamptz
);

ALTER TABLE public.gmail_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gmail_connections_read_safe" ON public.gmail_connections;
CREATE POLICY "gmail_connections_read_safe"
  ON public.gmail_connections
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

DROP POLICY IF EXISTS "gmail_connections_insert" ON public.gmail_connections;
CREATE POLICY "gmail_connections_insert"
  ON public.gmail_connections
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

DROP POLICY IF EXISTS "gmail_connections_delete" ON public.gmail_connections;
CREATE POLICY "gmail_connections_delete"
  ON public.gmail_connections
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

-- ---------------------------------------------------------------------------
-- 2) whatsapp_connections — stored WhatsApp Cloud API credentials
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.whatsapp_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number_id text NOT NULL,
  access_token text NOT NULL,
  webhook_verify_token text NOT NULL,
  from_number text,
  sync_enabled boolean NOT NULL DEFAULT true,
  connected_by uuid,
  connected_at timestamptz DEFAULT now(),
  last_message_at timestamptz
);

ALTER TABLE public.whatsapp_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "whatsapp_connections_read_safe" ON public.whatsapp_connections;
CREATE POLICY "whatsapp_connections_read_safe"
  ON public.whatsapp_connections
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

DROP POLICY IF EXISTS "whatsapp_connections_insert" ON public.whatsapp_connections;
CREATE POLICY "whatsapp_connections_insert"
  ON public.whatsapp_connections
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

DROP POLICY IF EXISTS "whatsapp_connections_delete" ON public.whatsapp_connections;
CREATE POLICY "whatsapp_connections_delete"
  ON public.whatsapp_connections
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

-- ---------------------------------------------------------------------------
-- 3) inbound_messages — unified inbox for emails + WhatsApp messages
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inbound_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel text NOT NULL CHECK (channel IN ('gmail', 'whatsapp')),
  external_id text NOT NULL,
  thread_id text,
  from_address text NOT NULL,
  to_address text NOT NULL,
  subject text,
  body_text text,
  body_html text,
  received_at timestamptz NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  raw_payload jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inbound_messages_channel_received
  ON public.inbound_messages (channel, received_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_inbound_messages_external
  ON public.inbound_messages (channel, external_id);

ALTER TABLE public.inbound_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "inbound_messages_read_safe" ON public.inbound_messages;
CREATE POLICY "inbound_messages_read_safe"
  ON public.inbound_messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.user_id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

DROP POLICY IF EXISTS "inbound_messages_insert" ON public.inbound_messages;
CREATE POLICY "inbound_messages_insert"
  ON public.inbound_messages
  FOR INSERT
  WITH CHECK (true);

COMMIT;

-- ============================================================================
-- OPERATOR NOTES
-- ============================================================================
-- 1. Apply this migration via Supabase SQL editor.
-- 2. Add env vars (see src/lib/integrations/gmail/config.ts and
--    src/lib/integrations/whatsapp/config.ts for required names).
-- 3. Visit /dashboard/external-inbox to connect Gmail / WhatsApp.
-- ============================================================================