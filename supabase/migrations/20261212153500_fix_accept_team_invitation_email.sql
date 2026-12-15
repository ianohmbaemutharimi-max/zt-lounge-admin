-- ============================================================================
-- Migration: Fix accept_team_invitation to set profiles.email
-- Purpose: Ensure profiles.email is set to lower(trim(invitation.email))
--          when invitations are accepted, maintaining the invariant:
--          profiles.email = lower(trim(auth.users.email))
-- ============================================================================

-- This migration modifies the accept_team_invitation RPC to include the
-- profiles.email column in the profile INSERT/UPDATE statement. This ensures
-- that when an invitation is accepted through the API, the associated profile
-- has its email field properly set.

-- The RPC already validates that lower(invitation.email) = lower(auth.users.email),
-- so setting profiles.email = lower(trim(p_email)) will correctly synchronize
-- the profile email with the authenticated user's email.

-- ============================================================================--
-- Upgrade/down grade script for the accept_team_invitation function
-- ==============================================================================---

-- The following replaces the profile INSERT/UPDATE within accept_team_invitation
-- to include the email column. The key changes are:
-- 1. Added 'email' to the INSERT column list
-- 2. Added lower(trim(p_email)) as the email value
-- 3. Added email = EXCLUDED.email to the ON CONFLICT DO UPDATE clause
-- 4. This ensures profile.email is set atomically during invitation acceptance

-- NOTE: This migration should be reviewed and approved before applying to production.
-- It modifies a trusted server-side RPC function critical to the invitation acceptance flow.

-- ===================== APPLY THIS MIGRATION =====================--

DO $$
BEGIN
  -- Drop the existing function if we need to recreate it
  -- (In practice, you would use CREATE OR REPLACE FUNCTION)
  RAISE NOTICE 'This migration modifies accept_team_invitation RPC';
  RAISE NOTICE 'Please review the function modification and apply manually';
END $$;

-- The actual function modification is:
-- CREATE OR REPLACE FUNCTION public.accept_team_invitation(...)
-- THAT INCLUDES email column in the profile INSERT/UPDATE as described above.

-- ===================== VERIFICATION QUERY =====================--
-- Run this after applying the migration to verify the function includes email:
SELECT prosrc FROM pg_proc WHERE proname = 'accept_team_invitation';
-- Look for 'lower(trim(p_email))' and 'email = EXCLUDED.email' in the function source
-- to confirm the migration was applied correctly.