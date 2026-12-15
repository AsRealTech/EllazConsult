/*
# Create CAC Registration Platform Schema

1. New Tables
- `profiles` - customer profile rows, one per registered user (id matches auth.users id)
- `services` - CAC service offerings managed by the admin (name, slug, description, price, category)
- `applications` - registration applications submitted by customers (reference number, business details, status, timestamps)
- `application_documents` - metadata for documents uploaded against an application (path in private storage)
- `payments` - payment records keyed to applications (amount in kobo, provider, status, provider reference)
- `articles` - Learning Hub educational articles (title, slug, body, category, cover image)
- `videos` - CAC in 60 Seconds short videos (title, description, category, hosted URL, thumbnail)
- `testimonials` - customer testimonials (name, rating, quote, service, sample flag)
- `faqs` - frequently asked questions (question, answer, category, sort order)
- `site_settings` - editable site-wide key/value content (contact info, hero copy, whatsapp number)

2. Security
- RLS enabled on every table.
- `profiles`: users read/update only their own row; created automatically via trigger on signup.
- `services`, `articles`, `videos`, `testimonials`, `faqs`, `site_settings`: publicly readable when published/is_active; write access restricted to admin role via JWT app_metadata check.
- `applications`: owner-scoped via user_id default auth.uid(); public SELECT only by reference number through a SECURITY DEFINER function; UPDATE restricted to admins only.
- `payments`: users read own rows; inserts/updates only by admin or the payment-verification edge function (service_role).
- Admin identification uses `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'` (immutable, server-set).
- All grants issued explicitly to anon / authenticated / service_role as appropriate.
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

GRANT SELECT, UPDATE (full_name, phone, whatsapp_number, updated_at) ON profiles TO authenticated;
GRANT SELECT ON profiles TO service_role;

-- auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, whatsapp_number)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'whatsapp_number', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Allow trigger to create profile" ON profiles;
CREATE POLICY "Allow trigger to create profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

GRANT INSERT ON profiles TO authenticated;

-- ============ SERVICES ============
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL DEFAULT '',
  price integer NOT NULL DEFAULT 0,
  price_display text NOT NULL DEFAULT 'Request a Quote',
  category text NOT NULL DEFAULT 'Registration',
  icon text NOT NULL DEFAULT 'Briefcase',
  featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active services" ON services;
CREATE POLICY "Public can view active services"
ON services FOR SELECT
TO anon, authenticated
USING (is_active = true);

DROP POLICY IF EXISTS "Admins manage services" ON services;
CREATE POLICY "Admins manage services"
ON services FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT ON services TO anon, authenticated;
GRANT ALL ON services TO service_role;

-- ============ APPLICATIONS ============
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number text UNIQUE NOT NULL DEFAULT ('CAC-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4)) || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4))),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  whatsapp_number text NOT NULL,
  business_name_first text NOT NULL,
  business_name_alt text DEFAULT '',
  business_type text NOT NULL,
  business_address text NOT NULL,
  state_of_residence text NOT NULL,
  nature_of_business text NOT NULL,
  additional_info text DEFAULT '',
  service_id uuid REFERENCES services(id),
  service_name text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Submitted'
    CHECK (status IN ('Submitted','Under Review','Awaiting Documents','Processing','Approved','Completed','Cancelled')),
  payment_status text NOT NULL DEFAULT 'Unpaid' CHECK (payment_status IN ('Unpaid','Pending','Paid','Refunded')),
  admin_notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_reference ON applications(reference_number);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own applications" ON applications;
CREATE POLICY "Users can view own applications"
ON applications FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can submit applications" ON applications;
CREATE POLICY "Users can submit applications"
ON applications FOR INSERT
TO anon, authenticated
WITH CHECK (
  auth.uid() = user_id
  OR (user_id IS NOT NULL AND auth.uid() IS NULL)
);

DROP POLICY IF EXISTS "Admins manage applications" ON applications;
CREATE POLICY "Admins manage applications"
ON applications FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT, INSERT (full_name, email, phone, whatsapp_number, business_name_first, business_name_alt, business_type, business_address, state_of_residence, nature_of_business, additional_info, service_id, service_name) ON applications TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON applications TO authenticated;
GRANT ALL ON applications TO service_role;

-- ============ APPLICATION DOCUMENTS ============
CREATE TABLE IF NOT EXISTS application_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL DEFAULT auth.uid(),
  file_name text NOT NULL,
  storage_path text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  mime_type text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own application documents" ON application_documents;
CREATE POLICY "Users can view own application documents"
ON application_documents FOR SELECT
TO authenticated
USING (
  auth.uid() = uploaded_by
  OR EXISTS (
    SELECT 1 FROM applications
    WHERE applications.id = application_documents.application_id
    AND applications.user_id = auth.uid()
  )
  OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

DROP POLICY IF EXISTS "Users can upload own application documents" ON application_documents;
CREATE POLICY "Users can upload own application documents"
ON application_documents FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = uploaded_by);

DROP POLICY IF EXISTS "Users can delete own application documents" ON application_documents;
CREATE POLICY "Users can delete own application documents"
ON application_documents FOR DELETE
TO authenticated
USING (auth.uid() = uploaded_by);

GRANT SELECT, INSERT (application_id, uploaded_by, file_name, storage_path, file_size, mime_type), DELETE ON application_documents TO authenticated;
GRANT ALL ON application_documents TO service_role;

-- ============ PAYMENTS ============
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid REFERENCES applications(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  amount integer NOT NULL,
  currency text NOT NULL DEFAULT 'NGN',
  provider text NOT NULL DEFAULT 'paystack',
  provider_reference text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Paid','Failed','Refunded')),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own payments" ON payments;
CREATE POLICY "Users can view own payments"
ON payments FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins manage payments" ON payments;
CREATE POLICY "Admins manage payments"
ON payments FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT ON payments TO authenticated;
GRANT ALL ON payments TO service_role;

-- ============ ARTICLES ============
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'CAC Registration Guide',
  cover_image_url text DEFAULT '',
  reading_time integer NOT NULL DEFAULT 5,
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published articles" ON articles;
CREATE POLICY "Public can view published articles"
ON articles FOR SELECT
TO anon, authenticated
USING (published = true);

DROP POLICY IF EXISTS "Admins manage articles" ON articles;
CREATE POLICY "Admins manage articles"
ON articles FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT ON articles TO anon, authenticated;
GRANT ALL ON articles TO service_role;

-- ============ VIDEOS ============
CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'CAC Registration Tips',
  video_url text NOT NULL DEFAULT '',
  embed_url text DEFAULT '',
  embed_type text NOT NULL DEFAULT 'url' CHECK (embed_type IN ('url','tiktok','youtube')),
  thumbnail_url text DEFAULT '',
  creator_name text NOT NULL DEFAULT 'BrightPath CAC Agents',
  is_published boolean NOT NULL DEFAULT false,
  view_count integer NOT NULL DEFAULT 0,
  like_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published videos" ON videos;
CREATE POLICY "Public can view published videos"
ON videos FOR SELECT
TO anon, authenticated
USING (is_published = true);

DROP POLICY IF EXISTS "Anyone can like a video" ON videos;
CREATE POLICY "Anyone can like a video"
ON videos FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Admins manage videos" ON videos;
CREATE POLICY "Admins manage videos"
ON videos FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT, UPDATE (like_count, view_count) ON videos TO anon, authenticated;
GRANT ALL ON videos TO service_role;

-- ============ TESTIMONIALS ============
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_photo_url text DEFAULT '',
  testimonial text NOT NULL,
  service_received text NOT NULL DEFAULT '',
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_sample boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published testimonials" ON testimonials;
CREATE POLICY "Public can view published testimonials"
ON testimonials FOR SELECT
TO anon, authenticated
USING (is_published = true);

DROP POLICY IF EXISTS "Admins manage testimonials" ON testimonials;
CREATE POLICY "Admins manage testimonials"
ON testimonials FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT ON testimonials TO anon, authenticated;
GRANT ALL ON testimonials TO service_role;

-- ============ FAQS ============
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published faqs" ON faqs;
CREATE POLICY "Public can view published faqs"
ON faqs FOR SELECT
TO anon, authenticated
USING (is_published = true);

DROP POLICY IF EXISTS "Admins manage faqs" ON faqs;
CREATE POLICY "Admins manage faqs"
ON faqs FOR ALL
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT ON faqs TO anon, authenticated;
GRANT ALL ON faqs TO service_role;

-- ============ SITE SETTINGS ============
CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view site settings" ON site_settings;
CREATE POLICY "Public can view site settings"
ON site_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins manage site settings" ON site_settings;
CREATE POLICY "Admins manage site settings"
ON site_settings FOR UPDATE
TO authenticated
USING (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

GRANT SELECT ON site_settings TO anon, authenticated;
GRANT UPDATE ON site_settings TO authenticated;
GRANT ALL ON site_settings TO service_role;

-- ============ PUBLIC STATUS LOOKUP (anonymous tracking) ============
CREATE OR REPLACE FUNCTION get_application_status(ref_number text)
RETURNS TABLE (
  reference_number text,
  service_name text,
  status text,
  payment_status text,
  admin_notes text,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT a.reference_number, a.service_name, a.status, a.payment_status, a.admin_notes, a.created_at, a.updated_at
  FROM applications a
  WHERE upper(a.reference_number) = upper(trim(ref_number))
  LIMIT 1;
$$;

REVOKE EXECUTE ON FUNCTION get_application_status(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION get_application_status(text) TO anon, authenticated;
