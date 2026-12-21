-- ============================================================================
-- SAIKOTO: REVIEWS & ACADEMY TESTIMONIALS SCHEMA WITH ROW LEVEL SECURITY (RLS)
-- ============================================================================
-- Execute this script in your Supabase project SQL Editor (https://supabase.com/dashboard)
-- This setup enforces:
-- 1. Zero service_role key reliance: Admins authenticate via standard Supabase Auth.
-- 2. Public visitors can ONLY read approved reviews and published academy testimonials.
-- 3. Public visitors can ONLY insert pending reviews with explicit consent.
-- 4. Public visitors CANNOT update or delete any reviews or modify moderation status.
-- 5. Exactly 2 academy testimonial slots exist, remaining unpublished until explicit approval.
-- ============================================================================

-- 1. ADMIN USERS TABLE
-- Maps authenticated Supabase users (from auth.users) to administrator privileges.
CREATE TABLE IF NOT EXISTS public.saikoto_admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.saikoto_admin_users ENABLE ROW LEVEL SECURITY;

-- Only authenticated admins can view the admin list
CREATE POLICY "Admins can view admin registry"
ON public.saikoto_admin_users
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. LEARNER REVIEWS TABLE
-- Stores public reviews submitted by Japanese learners.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saikoto_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    display_name TEXT NOT NULL CONSTRAINT display_name_length CHECK (char_length(trim(display_name)) >= 2 AND char_length(trim(display_name)) <= 50),
    rating SMALLINT NOT NULL CONSTRAINT rating_range CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT NOT NULL CONSTRAINT review_text_length CHECK (char_length(trim(review_text)) >= 10 AND char_length(trim(review_text)) <= 1000),
    consent BOOLEAN NOT NULL DEFAULT true CONSTRAINT consent_required CHECK (consent = true),
    status TEXT NOT NULL DEFAULT 'pending' CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Index for high-performance retrieval of approved reviews
CREATE INDEX IF NOT EXISTS idx_saikoto_reviews_status_created 
ON public.saikoto_reviews (status, created_at DESC);

-- Enable RLS
ALTER TABLE public.saikoto_reviews ENABLE ROW LEVEL SECURITY;

-- POLICY 2A: Public visitors can ONLY read reviews that have been approved
CREATE POLICY "Public visitors can read approved reviews only"
ON public.saikoto_reviews
FOR SELECT
TO anon, authenticated
USING (status = 'approved');

-- POLICY 2B: Public visitors can ONLY insert reviews with status = 'pending' and consent = true
CREATE POLICY "Public visitors can insert pending reviews only"
ON public.saikoto_reviews
FOR INSERT
TO anon, authenticated
WITH CHECK (
    status = 'pending' 
    AND consent = true 
    AND rating >= 1 AND rating <= 5
    AND char_length(trim(display_name)) >= 2 AND char_length(trim(display_name)) <= 50
    AND char_length(trim(review_text)) >= 10 AND char_length(trim(review_text)) <= 1000
);

-- POLICY 2C: Anonymous users are STRICTLY FORBIDDEN from updating or deleting
-- (No UPDATE or DELETE policies are granted to anon)

-- POLICY 2D: Authenticated Admins have full access (view pending, approve, reject, delete)
CREATE POLICY "Admins can view and moderate all reviews"
ON public.saikoto_reviews
FOR ALL
TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.saikoto_admin_users WHERE saikoto_admin_users.id = auth.uid())
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.saikoto_admin_users WHERE saikoto_admin_users.id = auth.uid())
);

-- ----------------------------------------------------------------------------
-- 3. SERVER-SIDE TRIGGER: ABUSE & SPAM PREVENTION (HARDENED SEARCH_PATH)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.saikoto_protect_review_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    is_admin BOOLEAN := false;
BEGIN
    IF auth.uid() IS NOT NULL THEN
        SELECT EXISTS (
            SELECT 1 FROM public.saikoto_admin_users WHERE id = auth.uid()
        ) INTO is_admin;
    END IF;

    -- Force status to 'pending' on insert for all non-admin callers
    IF TG_OP = 'INSERT' AND NOT is_admin THEN
        NEW.status := 'pending';
    END IF;

    -- Preserve immutable primary key and creation timestamp on update
    IF TG_OP = 'UPDATE' THEN
        NEW.id := OLD.id;
        NEW.created_at := OLD.created_at;
    END IF;

    -- Update timestamp
    NEW.updated_at := TIMEZONE('utc'::text, NOW());

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.saikoto_protect_review_insert() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_saikoto_protect_review ON public.saikoto_reviews;
CREATE TRIGGER trg_saikoto_protect_review
BEFORE INSERT OR UPDATE ON public.saikoto_reviews
FOR EACH ROW
EXECUTE FUNCTION public.saikoto_protect_review_insert();

-- ----------------------------------------------------------------------------
-- 4. ACADEMY TESTIMONIALS TABLE (EXACTLY 2 RESERVED SLOTS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saikoto_academy_testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slot_number SMALLINT NOT NULL UNIQUE CONSTRAINT valid_slot CHECK (slot_number IN (1, 2)),
    academy_name TEXT DEFAULT NULL CONSTRAINT academy_name_len CHECK (academy_name IS NULL OR char_length(academy_name) <= 120),
    representative_name TEXT DEFAULT NULL CONSTRAINT rep_name_len CHECK (representative_name IS NULL OR char_length(representative_name) <= 100),
    representative_title TEXT DEFAULT NULL CONSTRAINT rep_title_len CHECK (representative_title IS NULL OR char_length(representative_title) <= 120),
    logo_url TEXT DEFAULT NULL CONSTRAINT safe_logo_url CHECK (logo_url IS NULL OR logo_url ~* '^(https?://|assets/|images/)'),
    testimonial_text TEXT DEFAULT NULL CONSTRAINT testimonial_len CHECK (testimonial_text IS NULL OR char_length(testimonial_text) <= 2000),
    is_published BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.saikoto_academy_testimonials ENABLE ROW LEVEL SECURITY;

-- POLICY 4A: Public can ONLY view academy testimonials if is_published is true
CREATE POLICY "Public can view published academy testimonials only"
ON public.saikoto_academy_testimonials
FOR SELECT
TO anon, authenticated
USING (is_published = true);

-- POLICY 4B: Admins can view and update academy testimonials
CREATE POLICY "Admins can manage academy testimonials"
ON public.saikoto_academy_testimonials
FOR ALL
TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.saikoto_admin_users WHERE saikoto_admin_users.id = auth.uid())
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.saikoto_admin_users WHERE saikoto_admin_users.id = auth.uid())
);

-- Seed the exactly 2 reserved slots as UNPUBLISHED and EMPTY
INSERT INTO public.saikoto_academy_testimonials (slot_number, is_published)
VALUES 
    (1, false),
    (2, false)
ON CONFLICT (slot_number) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 5. LEAST-PRIVILEGE DATABASE PERMISSIONS
-- ----------------------------------------------------------------------------
REVOKE ALL ON TABLE public.saikoto_admin_users FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.saikoto_reviews FROM PUBLIC;
REVOKE ALL ON TABLE public.saikoto_academy_testimonials FROM PUBLIC;

GRANT SELECT (id, display_name, rating, review_text, status, created_at) ON public.saikoto_reviews TO anon, authenticated;
GRANT INSERT (display_name, rating, review_text, consent) ON public.saikoto_reviews TO anon, authenticated;
GRANT SELECT (id, slot_number, academy_name, representative_name, representative_title, logo_url, testimonial_text, is_published) ON public.saikoto_academy_testimonials TO anon, authenticated;
GRANT SELECT ON public.saikoto_admin_users TO authenticated;
GRANT UPDATE, DELETE ON public.saikoto_reviews TO authenticated;
GRANT UPDATE ON public.saikoto_academy_testimonials TO authenticated;

-- Dedicated least-privilege role template for direct server DB connections (if used):
-- CREATE ROLE saikoto_app_user WITH LOGIN PASSWORD 'CHANGE_ME_STRONG_SECRET' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
-- GRANT USAGE ON SCHEMA public TO saikoto_app_user;
-- GRANT SELECT, INSERT, UPDATE ON public.saikoto_reviews TO saikoto_app_user;

-- ============================================================================
-- HOW TO REGISTER YOUR FIRST ADMINISTRATOR
-- ============================================================================
-- 1. Create a user via Supabase Dashboard -> Authentication -> Users ("Add User")
--    e.g. Email: admin@saikoto.xyz, Password: [YourStrongPassword]
-- 2. In SQL Editor, register the user's UUID in saikoto_admin_users:
--
--    INSERT INTO public.saikoto_admin_users (id, email)
--    SELECT id, email FROM auth.users WHERE email = 'admin@saikoto.xyz'
--    ON CONFLICT (id) DO NOTHING;
-- ============================================================================
