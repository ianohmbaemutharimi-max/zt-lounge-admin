-- ============================================================
-- Migration: Narrow bookings RLS from broad `authenticated`
-- Author: ZT Lounge security remediation
-- Date: 2026-10-27
-- ============================================================
--
-- PROBLEM:
--   Prior RLS configuration granted TO authenticated EVERYTHING on bookings:
--     CREATE POLICY bookings_admin_all ON bookings FOR ALL TO authenticated
--        USING (true) WITH CHECK (true);
--   This was too broad: any logged-in user (profile without role check) could
--   read/update any booking row via the REST API.
--
-- FIX:
--   Replace the one-size-fits-all policy with role-scoped policies that
--   grant full access ONLY to users whose profiles.roles contain one of:
--     - super_admin
--     - admin
--
--   Non-admin authenticated users (e.g. staff with 'staff' role) are now
--   explicitly DENIED on bookings. They can still call the SECURITY DEFINER
--   RPCs (create_booking, confirm_booking, admin_booking) because those
--   functions execute with elevated privileges.
--
-- APPLY ORDER:
--   Must run AFTER any migration that creates the `public.bookings` table.
--   If the bookings table does not exist yet in your project, apply this
--   migration after the booking-table creation migration.
--
-- ============================================================

-- ---------------------------------------------------------------------------
-- Safety: drop any previously-created broad policy
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS bookings_broad_admin_all ON public.bookings;

-- ---------------------------------------------------------------------------
-- Enable RLS (idempotent)
-- ---------------------------------------------------------------------------
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Role-scoped CREATE OR REPLACE policy for authenticated users
-- ---------------------------------------------------------------------------
CREATE OR REPLACE POLICY bookings_admin_scoped
  ON public.bookings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      JOIN public.roles r ON r.id = p.role_id
      WHERE p.id = auth.uid()
        AND r.name IN ('super_admin', 'admin')
    )
  );

-- Add a clear comment describing allowed roles
COMMENT ON POLICY bookings_admin_scoped ON public.bookings IS
  'Role-scoped RLS: only super_admin or admin may read/update bookings. Non-admin authenticated users are denied.';

-- ---------------------------------------------------------------------------
-- Explicit deny for any other authenticated user without a role
-- ---------------------------------------------------------------------------
CREATE POLICY bookings_other_deny
  ON public.bookings
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (false);

COMMENT ON POLICY bookings_other_deny ON public.bookings IS
  'Explicitly deny access to authenticated users whose profile role is not super_admin/admin.';

-- ---------------------------------------------------------------------------
-- Legacy policy cleanup (for idempotent re-application)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS bookings_admin_all_old ON public.bookings;

-- Optional: log the applied policy
DO $$
BEGIN
  RAISE NOTICE 'RLS hardening applied to bookings: policy "bookings_admin_scoped" (super_admin/admin) active; other authenticated users denied.';
END $$;
