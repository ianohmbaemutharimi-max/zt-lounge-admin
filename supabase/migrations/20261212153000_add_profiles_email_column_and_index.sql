-- ============================================================================
-- Migration: Add profiles.email column and normalized unique index
-- Purpose: Add email column to profiles table, backfill from auth.users,
--          and create unique index on lower(trim(email))
-- ============================================================================

-- 1. Add email column to profiles if it does not exist
-- The column is nullable and stores normalized copies of auth.users.email
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN email text;
    RAISE NOTICE 'Added profiles.email column';
  ELSE
    RAISE NOTICE 'profiles.email column already exists';
  END IF;
END $$;

-- 2. Backfill email from auth.users.email with normalization
-- Only update profiles that don't already have an email set
UPDATE public.profiles
SET email = lower(trim(auth.users.email))
FROM public.auth.users
WHERE profiles.user_id = auth.users.id
  AND email IS NULL;

-- 3. Create unique index on lower(trim(email)) for non-empty emails
-- This index enforces uniqueness on normalized email addresses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'profiles_email_normalized_uidx'
  ) THEN
    CREATE UNIQUE INDEX profiles_email_normalized_uidx
      ON public.profiles (lower(trim(email)))
      WHERE (email IS NOT NULL AND trim(email) <> ''::text);
    RAISE NOTICE 'Created profiles_email_normalized_uidx index';
  ELSE
    RAISE NOTICE 'profiles_email_normalized_uidx index already exists';
  END IF;
END $$;

-- 4. Add column comment
COMMENT ON COLUMN public.profiles.email IS 'Normalized copy of auth.users.email using lower(trim()). Nullable at creation.';

-- 5. Verify the final state
SELECT 
  'profiles.email column exists: ' || 
  CASE WHEN EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN 'YES' ELSE 'NO' END AS email_column,
  'profiles_email_normalized_uidx index exists: ' || 
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'profiles_email_normalized_uidx'
  ) THEN 'YES' ELSE 'NO' END AS index_exists,
  'Profiles with email: ' || count(*) FILTER (WHERE email IS NOT NULL) 
  || '/' || count(*) AS profile_email_status
FROM profiles;