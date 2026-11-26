-- Create membership_plans and membership_plan_benefits tables for public membership display
-- Supports /api/membership-plans endpoint serving active plans with benefits

CREATE TABLE IF NOT EXISTS membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  annual_price INTEGER NOT NULL DEFAULT 0,
  registration_fee INTEGER NOT NULL DEFAULT 0,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS membership_plan_benefits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES membership_plans(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_plan_benefits ENABLE ROW LEVEL SECURITY;

-- Public read policy for active plans
CREATE POLICY "Public can read active membership plans"
  ON membership_plans
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Public read policy for active benefits
CREATE POLICY "Public can read active plan benefits"
  ON membership_plan_benefits
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Indexes for API query performance
CREATE INDEX IF NOT EXISTS idx_membership_plans_active_order
  ON membership_plans(is_active, display_order);

CREATE INDEX IF NOT EXISTS idx_membership_plan_benefits_plan_active
  ON membership_plan_benefits(plan_id, is_active, display_order);

-- Insert sample membership plans
INSERT INTO membership_plans (name, slug, description, annual_price, registration_fee, display_order, is_active) VALUES
  ('Bronze', 'bronze', 'Entry-level membership with essential benefits.', 5000, 1000, 1, true),
  ('Silver', 'silver', 'Mid-tier membership with expanded benefits.', 10000, 1500, 2, true),
  ('Gold', 'gold', 'Premium membership with exclusive perks.', 20000, 2500, 3, true),
  ('Platinum', 'platinum', 'Ultimate VIP membership with all benefits.', 40000, 5000, 4, true)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample benefits for Bronze plan
INSERT INTO membership_plan_benefits (plan_id, description, display_order, is_active)
SELECT id, 'Priority access during peak hours', 1, true FROM membership_plans WHERE slug = 'bronze'
UNION ALL
SELECT id, '10% discount on all services', 2, true FROM membership_plans WHERE slug = 'bronze'
UNION ALL
SELECT id, 'Member-only newsletter', 3, true FROM membership_plans WHERE slug = 'bronze'
ON CONFLICT DO NOTHING;

-- Insert sample benefits for Silver plan
INSERT INTO membership_plan_benefits (plan_id, description, display_order, is_active)
SELECT id, 'Priority access during peak hours', 1, true FROM membership_plans WHERE slug = 'silver'
UNION ALL
SELECT id, '15% discount on all services', 2, true FROM membership_plans WHERE slug = 'silver'
UNION ALL
SELECT id, 'Member-only newsletter', 3, true FROM membership_plans WHERE slug = 'silver'
UNION ALL
SELECT id, 'Free guest pass (2 per year)', 4, true FROM membership_plans WHERE slug = 'silver'
ON CONFLICT DO NOTHING;

-- Insert sample benefits for Gold plan
INSERT INTO membership_plan_benefits (plan_id, description, display_order, is_active)
SELECT id, 'Priority access during peak hours', 1, true FROM membership_plans WHERE slug = 'gold'
UNION ALL
SELECT id, '20% discount on all services', 2, true FROM membership_plans WHERE slug = 'gold'
UNION ALL
SELECT id, 'Member-only newsletter', 3, true FROM membership_plans WHERE slug = 'gold'
UNION ALL
SELECT id, 'Free guest pass (4 per year)', 4, true FROM membership_plans WHERE slug = 'gold'
UNION ALL
SELECT id, 'Complimentary monthly detail', 5, true FROM membership_plans WHERE slug = 'gold'
ON CONFLICT DO NOTHING;

-- Insert sample benefits for Platinum plan
INSERT INTO membership_plan_benefits (plan_id, description, display_order, is_active)
SELECT id, 'Priority access during peak hours', 1, true FROM membership_plans WHERE slug = 'platinum'
UNION ALL
SELECT id, '25% discount on all services', 2, true FROM membership_plans WHERE slug = 'platinum'
UNION ALL
SELECT id, 'Member-only newsletter', 3, true FROM membership_plans WHERE slug = 'platinum'
UNION ALL
SELECT id, 'Free guest pass (unlimited)', 4, true FROM membership_plans WHERE slug = 'platinum'
UNION ALL
SELECT id, 'Complimentary weekly detail', 5, true FROM membership_plans WHERE slug = 'platinum'
UNION ALL
SELECT id, 'Dedicated concierge service', 6, true FROM membership_plans WHERE slug = 'platinum'
ON CONFLICT DO NOTHING;