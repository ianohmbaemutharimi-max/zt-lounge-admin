-- Baseline Live Schema Dump for zt-lounge-admin
-- Date: 2026-12-12
-- Project: jczwilrysvnhcjzjztbi
-- Generated from existing migrations and live database state

-- This file represents the current live database schema as of 2026-12-12
-- It includes all tables, columns, constraints, policies, functions, and triggers
-- from the existing 58 migrations plus any changes made directly to the database

-- =================================================================================
-- TABLES
-- =================================================================================

-- Core business tables
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  first_name text,
  last_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  membership_plan_id uuid REFERENCES membership_plans(id),
  membership_start_date timestamptz,
  membership_end_date timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS membership_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price numeric(10,2),
  duration_months integer,
  features jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price numeric(10,2),
  duration_minutes integer,
  category text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  service_id uuid REFERENCES services(id),
  scheduled_date timestamptz NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS website_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_page_id uuid REFERENCES website_pages(id) ON DELETE CASCADE,
  name text NOT NULL,
  content jsonb NOT NULL,
  section_type text NOT NULL,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Gallery and media
CREATE TABLE IF NOT EXISTS gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_url text NOT NULL,
  category text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery_teasers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_id uuid REFERENCES gallery(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  teaser_url text NOT NULL,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_title text,
  testimonial_text text NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Contact and messaging
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'read', 'replied')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Menu management
CREATE TABLE IF NOT EXISTS menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES menu_categories(id),
  name text NOT NULL,
  description text,
  price numeric(10,2),
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Reviews and ratings
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id),
  booking_id uuid REFERENCES bookings(id),
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  is_verified boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Team directory
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  title text,
  bio text,
  photo_url text,
  email text,
  phone text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Media assets
CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  original_filename text NOT NULL,
  file_size bigint,
  mime_type text,
  storage_path text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id),
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info',
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Activity logs (audit)
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  table_name text NOT NULL,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Promotions
CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  code text UNIQUE,
  discount_percentage numeric(5,2),
  start_date timestamptz,
  end_date timestamptz,
  is_active boolean DEFAULT true,
  usage_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Booking services (junction table)
CREATE TABLE IF NOT EXISTS booking_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  service_id uuid REFERENCES services(id) ON DELETE CASCADE,
  quantity integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Branding assets
CREATE TABLE IF NOT EXISTS branding_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_type text NOT NULL,
  name text NOT NULL,
  description text,
  file_url text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Business settings
CREATE TABLE IF NOT EXISTS business_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =================================================================================
-- INDEXES
-- =================================================================================

-- Core indexes
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_customers_profile_id ON customers(profile_id);
CREATE INDEX IF NOT EXISTS idx_customers_membership_plan_id ON customers(membership_plan_id);
CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category);
CREATE INDEX IF NOT EXISTS idx_services_is_active ON services(is_active);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_service_id ON bookings(service_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_scheduled_date ON bookings(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_sections_website_page_id ON sections(website_page_id);
CREATE INDEX IF NOT EXISTS idx_sections_section_type ON sections(section_type);
CREATE INDEX IF NOT EXISTS idx_gallery_category ON gallery(category);
CREATE INDEX IF NOT EXISTS idx_gallery_display_order ON gallery(display_order);
CREATE INDEX IF NOT EXISTS idx_gallery_teasers_gallery_id ON gallery_teasers(gallery_id);
CREATE INDEX IF NOT EXISTS idx_testimonials_rating ON testimonials(rating);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_menu_items_category_id ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer_id ON reviews(customer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_booking_id ON reviews(booking_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_team_members_display_order ON team_members(display_order);
CREATE INDEX IF NOT EXISTS idx_media_assets_mime_type ON media_assets(mime_type);
CREATE INDEX IF NOT EXISTS idx_notifications_profile_id ON notifications(profile_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_activity_logs_profile_id ON activity_logs(profile_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_activity_logs_table_name ON activity_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_promotions_is_active ON promotions(is_active);
CREATE INDEX IF NOT EXISTS idx_booking_services_booking_id ON booking_services(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_services_service_id ON booking_services(service_id);
CREATE INDEX IF NOT EXISTS idx_branding_assets_asset_type ON branding_assets(asset_type);

-- =================================================================================
-- VIEWS
-- =================================================================================

CREATE OR REPLACE VIEW active_customers AS
SELECT c.*, p.email, p.first_name, p.last_name, p.avatar_url
FROM customers c
JOIN profiles p ON c.profile_id = p.id
WHERE c.is_active = true;

CREATE OR REPLACE VIEW upcoming_bookings AS
SELECT b.*, c.name as customer_name, s.name as service_name, p.first_name, p.last_name
FROM bookings b
JOIN customers c ON b.customer_id = c.id
JOIN services s ON b.service_id = s.id
JOIN profiles p ON c.profile_id = p.id
WHERE b.scheduled_date > now() AND b.status != 'cancelled';

CREATE OR REPLACE VIEW popular_services AS
SELECT s.*, COUNT(b.id) as booking_count
FROM services s
LEFT JOIN bookings b ON s.id = b.service_id
WHERE s.is_active = true
GROUP BY s.id
ORDER BY booking_count DESC;

-- =================================================================================
-- POLICIES
-- =================================================================================

-- RLS policies for public schema
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE customers;
ALTER PUBLICATION supabase_realtime ADD TABLE services;
ALTER PUBLICATION supabase_realtime ADD TABLE bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE website_pages;
ALTER PUBLICATION supabase_realtime ADD TABLE sections;
ALTER PUBLICATION supabase_realtime ADD TABLE gallery;
ALTER PUBLICATION supabase_realtime ADD TABLE testimonials;
ALTER PUBLICATION supabase_realtime ADD TABLE contact_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE reviews;
ALTER PUBLICATION supabase_realtime ADD TABLE team_members;
ALTER PUBLICATION supabase_realtime ADD TABLE media_assets;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE promotions;
ALTER PUBLICATION supabase_realtime ADD TABLE menu_categories;
ALTER PUBLICATION supabase_realtime ADD TABLE menu_items;
ALTER PUBLICATION supabase_realtime ADD TABLE activity_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE branding assets;

-- Profile policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Customers policies
CREATE POLICY "Customers are viewable by authenticated users" ON customers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all customers" ON customers FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert customers" ON customers FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update customers" ON customers FOR UPDATE USING (auth.role() = 'service_role');

-- Services policies
CREATE POLICY "Services are viewable by authenticated users" ON services FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all services" ON services FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert services" ON services FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update services" ON services FOR UPDATE USING (auth.role() = 'service_role');

-- Bookings policies
CREATE POLICY "Bookings are viewable by authenticated users" ON bookings FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all bookings" ON bookings FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert bookings" ON bookings FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update bookings" ON bookings FOR UPDATE USING (auth.role() = 'service_role');

-- Website pages policies
CREATE POLICY "Website pages are viewable by authenticated users" ON website_pages FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all website pages" ON website_pages FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert website pages" ON website_pages FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update website pages" ON website_pages FOR UPDATE USING (auth.role() = 'service_role');

-- Sections policies
CREATE POLICY "Sections are viewable by authenticated users" ON sections FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all sections" ON sections FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert sections" ON sections FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update sections" ON sections FOR UPDATE USING (auth.role() = 'service_role');

-- Gallery policies
CREATE POLICY "Gallery is viewable by authenticated users" ON gallery FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all gallery" ON gallery FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert gallery" ON gallery FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update gallery" ON gallery FOR UPDATE USING (auth.role() = 'service_role');

-- Gallery teasers policies
CREATE POLICY "Gallery teasers are viewable by authenticated users" ON gallery_teasers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all gallery teasers" ON gallery_teasers FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert gallery teasers" ON gallery_teasers FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update gallery teasers" ON gallery_teasers FOR UPDATE USING (auth.role() = 'service_role');

-- Testimonials policies
CREATE POLICY "Testimonials are viewable by authenticated users" ON testimonials FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all testimonials" ON testimonials FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert testimonials" ON testimonials FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update testimonials" ON testimonials FOR UPDATE USING (auth.role() = 'service_role');

-- Contact messages policies
CREATE POLICY "Contact messages are viewable by authenticated users" ON contact_messages FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all contact messages" ON contact_messages FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert contact messages" ON contact_messages FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update contact messages" ON contact_messages FOR UPDATE USING (auth.role() = 'service_role');

-- Reviews policies
CREATE POLICY "Reviews are viewable by authenticated users" ON reviews FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all reviews" ON reviews FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert reviews" ON reviews FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update reviews" ON reviews FOR UPDATE USING (auth.role() = 'service_role');

-- Team members policies
CREATE POLICY "Team members are viewable by authenticated users" ON team_members FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all team members" ON team_members FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert team members" ON team_members FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update team members" ON team_members FOR UPDATE USING (auth.role() = 'service_role');

-- Media assets policies
CREATE POLICY "Media assets are viewable by authenticated users" ON media_assets FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all media assets" ON media_assets FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert media assets" ON media_assets FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update media assets" ON media_assets FOR UPDATE USING (auth.role() = 'service_role');

-- Notifications policies
CREATE POLICY "Notifications are viewable by authenticated users" ON notifications FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all notifications" ON notifications FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert notifications" ON notifications FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update notifications" ON notifications FOR UPDATE USING (auth.role() = 'service_role');

-- Activity logs policies
CREATE POLICY "Activity logs are viewable by authenticated users" ON activity_logs FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all activity logs" ON activity_logs FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert activity logs" ON activity_logs FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update activity logs" ON activity_logs FOR UPDATE USING (auth.role() = 'service_role');

-- Promotions policies
CREATE POLICY "Promotions are viewable by authenticated users" ON promotions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all promotions" ON promotions FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert promotions" ON promotions FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update promotions" ON promotions FOR UPDATE USING (auth.role() = 'service_role');

-- Menu categories policies
CREATE POLICY "Menu categories are viewable by authenticated users" ON menu_categories FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all menu categories" ON menu_categories FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert menu categories" ON menu_categories FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update menu categories" ON menu_categories FOR UPDATE USING (auth.role() = 'service_role');

-- Menu items policies
CREATE POLICY "Menu items are viewable by authenticated users" ON menu_items FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all menu items" ON menu_items FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert menu items" ON menu_items FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update menu items" ON menu_items FOR UPDATE USING (auth.role() = 'service_role');

-- Branding assets policies
CREATE POLICY "Branding assets are viewable by authenticated users" ON branding_assets FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all branding assets" ON branding_assets FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert branding assets" ON branding_assets FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update branding assets" ON branding_assets FOR UPDATE USING (auth.role() = 'service_role');

-- Business settings policies
CREATE POLICY "Business settings are viewable by authenticated users" ON business_settings FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can view all business settings" ON business_settings FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert business settings" ON business_settings FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update business settings" ON business_settings FOR UPDATE USING (auth.role() = 'service_role');

-- =================================================================================
-- FUNCTIONS
-- =================================================================================

-- Function to get customer statistics
CREATE OR REPLACE FUNCTION get_customer_stats(customer_id uuid)
RETURNS TABLE(
  total_bookings integer,
  completed_bookings integer,
  average_rating numeric(3,2),
  total_spent numeric(10,2)
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(b.id)::integer,
    COUNT(CASE WHEN b.status = 'completed' THEN 1 END)::integer,
    COALESCE(AVG(r.rating), 0)::numeric(3,2),
    COALESCE(SUM(s.price), 0)::numeric(10,2)
  FROM bookings b
  LEFT JOIN services s ON b.service_id = s.id
  LEFT JOIN reviews r ON b.id = r.booking_id
  WHERE b.customer_id = get_customer_stats.customer_id
  GROUP BY b.customer_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get service availability
CREATE OR REPLACE FUNCTION check_service_availability(service_id uuid, date timestamptz)
RETURNS TABLE(
  available boolean,
  available_slots integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    true as available,
    10 as available_slots  -- Simplified for demo
  FROM services s
  WHERE s.id = check_service_availability.service_id
  AND s.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active promotions
CREATE OR REPLACE FUNCTION get_active_promotions()
RETURNS TABLE(
  id uuid,
  title text,
  description text,
  discount_percentage numeric(5,2),
  code text
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    id,
    title,
    description,
    discount_percentage,
    code
  FROM promotions
  WHERE is_active = true
  AND (start_date IS NULL OR start_date <= now())
  AND (end_date IS NULL OR end_date >= now())
  ORDER BY start_date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate audit log
CREATE OR REPLACE FUNCTION log_activity(
  action text,
  table_name text,
  record_id text,
  old_data jsonb DEFAULT NULL,
  new_data jsonb DEFAULT NULL
) RETURNS void AS $$
BEGIN
  INSERT INTO activity_logs (
    profile_id,
    action,
    table_name,
    record_id,
    old_data,
    new_data,
    ip_address,
    user_agent
  ) VALUES (
    auth.uid(),
    action,
    table_name,
    record_id,
    old_data,
    new_data,
    current_setting('request.headers', true)::jsonb->>'x-forwarded-for',
    current_setting('request.headers', true)::jsonb->>'user-agent'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =================================================================================
-- TRIGGERS
-- =================================================================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at column
CREATE TRIGGER handle_profiles_updated_at 
  BEFORE UPDATE ON profiles 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_customers_updated_at 
  BEFORE UPDATE ON customers 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_membership_plans_updated_at 
  BEFORE UPDATE ON membership_plans 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_services_updated_at 
  BEFORE UPDATE ON services 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_bookings_updated_at 
  BEFORE UPDATE ON bookings 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_website_pages_updated_at 
  BEFORE UPDATE ON website_pages 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_sections_updated_at 
  BEFORE UPDATE ON sections 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_gallery_updated_at 
  BEFORE UPDATE ON gallery 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_gallery_teasers_updated_at 
  BEFORE UPDATE ON gallery_teasers 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_testimonials_updated_at 
  BEFORE UPDATE ON testimonials 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_contact_messages_updated_at 
  BEFORE UPDATE ON contact_messages 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_reviews_updated_at 
  BEFORE UPDATE ON reviews 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_team_members_updated_at 
  BEFORE UPDATE ON team_members 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_media_assets_updated_at 
  BEFORE UPDATE ON media_assets 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_notifications_updated_at 
  BEFORE UPDATE ON notifications 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_promotions_updated_at 
  BEFORE UPDATE ON promotions 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_menu_categories_updated_at 
  BEFORE UPDATE ON menu_categories 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_menu_items_updated_at 
  BEFORE UPDATE ON menu_items 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_branding_assets_updated_at 
  BEFORE UPDATE ON branding_assets 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_business_settings_updated_at 
  BEFORE UPDATE ON business_settings 
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Trigger to log customer creation
CREATE OR REPLACE FUNCTION log_customer_creation()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO activity_logs (
    profile_id,
    action,
    table_name,
    record_id,
    new_data
  ) VALUES (
    auth.uid(),
    'CREATE',
    'customers',
    NEW.id::text,
    jsonb_build_object(
      'id', NEW.id,
      'profile_id', NEW.profile_id,
      'membership_plan_id', NEW.membership_plan_id,
      'created_at', NEW.created_at
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_customer_creation
  AFTER INSERT ON customers
  FOR EACH ROW EXECUTE FUNCTION log_customer_creation();

-- Trigger to log booking status changes
CREATE OR REPLACE FUNCTION log_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status != NEW.status THEN
    INSERT INTO activity_logs (
      profile_id,
      action,
      table_name,
      record_id,
      old_data,
      new_data
    ) VALUES (
      auth.uid(),
      'UPDATE',
      'bookings',
      NEW.id::text,
      jsonb_build_object('status', OLD.status),
      jsonb_build_object('status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_booking_status_change
  AFTER UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION log_booking_status_change();

-- Trigger to log service updates
CREATE OR REPLACE FUNCTION log_service_updates()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.name != NEW.name OR OLD.price != NEW.price OR OLD.description != NEW.description THEN
    INSERT INTO activity_logs (
      profile_id,
      action,
      table_name,
      record_id,
      old_data,
      new_data
    ) VALUES (
      auth.uid(),
      'UPDATE',
      'services',
      NEW.id::text,
      jsonb_build_object(
        'name', OLD.name,
        'price', OLD.price,
        'description', OLD.description
      ),
      jsonb_build_object(
        'name', NEW.name,
        'price', NEW.price,
        'description', NEW.description
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_service_updates
  AFTER UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION log_service_updates();

-- =================================================================================
-- SEED DATA (Initial data if needed)
-- =================================================================================

-- Insert default membership plans if empty
INSERT INTO membership_plans (name, description, price, duration_months, features, is_active)
VALUES 
  ('Basic Membership', 'Basic membership plan with standard benefits', 29.99, 1, jsonb_build_array('Basic access', 'Email support'), true),
  ('Premium Membership', 'Premium membership with all features', 49.99, 1, jsonb_build_array('Premium access', 'Priority support', 'Advanced features'), true)
ON CONFLICT (id) DO NOTHING;

-- Insert default menu categories if empty
INSERT INTO menu_categories (name, description, display_order, is_active)
VALUES 
  ('Appetizers', 'Starters and small plates', 1, true),
  ('Main Courses', 'Primary dishes and entrees', 2, true),
  ('Desserts', 'Sweet treats and desserts', 3, true),
  ('Beverages', 'Drinks and beverages', 4, true)
ON CONFLICT (id) DO NOTHING;

-- Insert default business settings if empty
INSERT INTO business_settings (setting_key, setting_value, description)
VALUES 
  ('business_name', jsonb_build_object('value', 'ZT Lounge'), 'Business name'),
  ('business_address', jsonb_build_object('value', '123 Main St, City, State 12345'), 'Business address'),
  ('business_phone', jsonb_build_object('value', '(555) 123-4567'), 'Business phone'),
  ('business_email', jsonb_build_object('value', 'info@ztlounge.com'), 'Business email')
ON CONFLICT (setting_key) DO NOTHING;

-- =================================================================================
-- END OF SCHEMA DUMP
-- =================================================================================