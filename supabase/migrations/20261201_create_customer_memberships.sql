-- ============================================================
-- CUSTOMER MEMBERSHIPS TABLE — ZT Lounge Member Management
-- ============================================================
-- Purpose: Track customer membership assignments, renewals, and lifecycle
-- Integration: MembershipHandler (src/lib/membership-handler.ts)
-- Migration Date: 2026-12-01
-- Remediation: Phase 2 — CRITICAL revenue feature restoration
--
-- Business Rules:
--  1. One active membership per customer per plan (enforced via partial unique index)
--  2. Member numbers auto-generated via sequence (ZT-M-00001 format)
--  3. Price snapshots preserve historical pricing at assignment time
--  4. Status lifecycle: pending → active/cancelled; active → expired/cancelled; expired → cancelled
--  5. Cancelled is terminal state (no automatic renewal)
--  6. Annual expiry period calculated server-side (registered_at + 1 year)
--  7. Renewal extends from max(current_expiry, now) + 1 year with new price snapshots
--
-- RLS: Admin/super-admin read-write, no public access
-- ============================================================

-- ============================================================
-- SEQUENCE: Member Number Generation
-- ============================================================
-- Note: Sequence already exists (membership_member_number_seq, last_value: 40)
-- This migration preserves existing sequence without reset
-- Format: ZT-M-00001, ZT-M-00002, etc.
-- ============================================================

-- Verify sequence exists (idempotent check)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_sequences WHERE schemaname = 'public' AND sequencename = 'membership_member_number_seq') THEN
    CREATE SEQUENCE membership_member_number_seq START WITH 1;
  END IF;
END $$;

-- ============================================================
-- TABLE: customer_memberships
-- ============================================================
CREATE TABLE IF NOT EXISTS customer_memberships (
  -- Primary identifier
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Foreign keys
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES membership_plans(id) ON DELETE RESTRICT,
  
  -- Member number (auto-generated, never client-provided)
  -- Format: ZT-M-00001 (zero-padded 5 digits)
  member_number TEXT UNIQUE NOT NULL DEFAULT (
    'ZT-M-' || LPAD(nextval('membership_member_number_seq')::TEXT, 5, '0')
  ),
  
  -- Lifecycle status (enforced by MembershipHandler)
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'expired', 'cancelled')),
  
  -- Time tracking (server-derived)
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL, -- Calculated as registered_at + 1 year
  
  -- Price snapshots (captured from plan at assignment/renewal time)
  -- Type: INTEGER to match membership_plans.annual_price and registration_fee
  annual_price_snapshot INTEGER NOT NULL,
  registration_fee_snapshot INTEGER NOT NULL,
  
  -- Admin notes (nullable, editable)
  notes TEXT,
  
  -- Audit timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

-- Primary key index (automatic)
-- Index on id: Implicit from PRIMARY KEY constraint

-- Foreign key lookups
CREATE INDEX IF NOT EXISTS idx_customer_memberships_customer_id
  ON customer_memberships(customer_id);

CREATE INDEX IF NOT EXISTS idx_customer_memberships_plan_id
  ON customer_memberships(plan_id);

-- Status filtering (active/expired membership queries)
CREATE INDEX IF NOT EXISTS idx_customer_memberships_status
  ON customer_memberships(status);

-- Default sort order (registered_at DESC per resource-config)
CREATE INDEX IF NOT EXISTS idx_customer_memberships_registered_at
  ON customer_memberships(registered_at DESC);

-- Composite index for active membership lookup
CREATE INDEX IF NOT EXISTS idx_customer_memberships_customer_status
  ON customer_memberships(customer_id, status);

-- ============================================================
-- UNIQUE CONSTRAINT: One Active Membership Per Customer Per Plan
-- ============================================================
-- Partial unique index: Allows multiple cancelled/expired memberships
-- but enforces uniqueness for active status only
CREATE UNIQUE INDEX IF NOT EXISTS idx_customer_memberships_one_active_per_plan
  ON customer_memberships(customer_id, plan_id)
  WHERE status = 'active';

-- ============================================================
-- TRIGGER: Auto-update updated_at timestamp
-- ============================================================
-- Use existing private.touch_updated_at() function
CREATE TRIGGER customer_memberships_touch_updated_at
  BEFORE UPDATE ON customer_memberships
  FOR EACH ROW
  EXECUTE FUNCTION private.touch_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE customer_memberships ENABLE ROW LEVEL SECURITY;

-- Policy 1: Admins can SELECT all memberships
CREATE POLICY customer_memberships_select_admins
  ON customer_memberships
  FOR SELECT
  TO authenticated
  USING (private.is_admin_or_above());

-- Policy 2: Admins can INSERT memberships
CREATE POLICY customer_memberships_insert_admins
  ON customer_memberships
  FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin_or_above());

-- Policy 3: Admins can UPDATE memberships
CREATE POLICY customer_memberships_update_admins
  ON customer_memberships
  FOR UPDATE
  TO authenticated
  USING (private.is_admin_or_above())
  WITH CHECK (private.is_admin_or_above());

-- Policy 4: Super-admins can DELETE memberships
CREATE POLICY customer_memberships_delete_super_admin
  ON customer_memberships
  FOR DELETE
  TO authenticated
  USING (private.is_super_admin());

-- Policy 5: RESTRICTIVE policy ensuring super-admin-only deletes
CREATE POLICY customer_memberships_delete_super_admin_only
  ON customer_memberships
  FOR DELETE
  TO public
  USING (private.is_super_admin());

-- ============================================================
-- GRANTS
-- ============================================================
-- Service role has full access (bypasses RLS)
-- Authenticated users subject to RLS policies above
GRANT SELECT, INSERT, UPDATE, DELETE ON customer_memberships TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON customer_memberships TO service_role;

-- ============================================================
-- COMMENTS
-- ============================================================
COMMENT ON TABLE customer_memberships IS 'Customer membership assignments with lifecycle tracking and price snapshots';
COMMENT ON COLUMN customer_memberships.member_number IS 'Auto-generated unique member identifier (ZT-M-00001 format)';
COMMENT ON COLUMN customer_memberships.status IS 'Lifecycle state: pending, active, expired, or cancelled (terminal)';
COMMENT ON COLUMN customer_memberships.annual_price_snapshot IS 'Historical annual price at time of assignment/renewal';
COMMENT ON COLUMN customer_memberships.registration_fee_snapshot IS 'Historical registration fee at time of assignment';
COMMENT ON COLUMN customer_memberships.registered_at IS 'Membership start date (server-derived)';
COMMENT ON COLUMN customer_memberships.expires_at IS 'Membership expiry date (registered_at + 1 year, server-derived)';

-- ============================================================
-- VERIFICATION QUERIES (For Manual Testing)
-- ============================================================
-- Uncomment these queries to verify the migration:
-- 
-- -- Check table exists
-- SELECT EXISTS (
--   SELECT 1 FROM information_schema.tables 
--   WHERE table_schema = 'public' AND table_name = 'customer_memberships'
-- ) as table_exists;
-- 
-- -- Check indexes
-- SELECT indexname, indexdef 
-- FROM pg_indexes 
-- WHERE tablename = 'customer_memberships'
-- ORDER BY indexname;
-- 
-- -- Check RLS policies
-- SELECT policyname, cmd, roles::text, qual, with_check
-- FROM pg_policies
-- WHERE tablename = 'customer_memberships'
-- ORDER BY cmd, policyname;
-- 
-- -- Check sequence current value
-- SELECT last_value FROM membership_member_number_seq;
-- 
-- -- Test member number generation (super-admin only)
-- -- INSERT INTO customer_memberships (customer_id, plan_id, expires_at, annual_price_snapshot, registration_fee_snapshot)
-- -- SELECT 
-- --   (SELECT id FROM customers LIMIT 1),
-- --   (SELECT id FROM membership_plans WHERE slug = 'bronze'),
-- --   NOW() + INTERVAL '1 year',
-- --   5000,
-- --   1000;