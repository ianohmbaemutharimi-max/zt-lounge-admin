-- ============================================================
-- NORMALIZE CUSTOMER PHONE RPC
-- ============================================================
-- Purpose: Provide RPC wrapper for phone normalization used by MembershipHandler
-- Integration: src/lib/membership-handler.ts line 123-125
-- Migration Date: 2026-12-01
-- Remediation: Phase 2 — Required for customer membership creation
--
-- Business Rules:
--  1. Accepts raw phone input (e.g., "0712345678", "+254712345678")
--  2. Normalizes to E.164 format for Kenyan numbers
--  3. Handles common formats: 07XX → +2547XX, 01XX → +2541XX
--  4. Used for canonical customer deduplication via phone_normalized column
--
-- Note: Builds on existing normalize_phone() function (basic sanitization)
-- ============================================================

CREATE OR REPLACE FUNCTION public.normalize_customer_phone(p_phone TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  cleaned TEXT;
BEGIN
  -- Return NULL for empty/null input
  IF p_phone IS NULL OR TRIM(p_phone) = '' THEN
    RETURN NULL;
  END IF;
  
  -- Basic sanitization: remove non-digit/non-plus characters
  cleaned := regexp_replace(TRIM(p_phone), '[^0-9+]', '', 'g');
  
  -- Empty after cleaning → invalid
  IF cleaned = '' THEN
    RETURN NULL;
  END IF;
  
  -- Already E.164 format → return as-is
  IF cleaned LIKE '+%' THEN
    RETURN cleaned;
  END IF;
  
  -- Kenyan local format normalization
  -- 07XX XXXXXX → +2547XX XXXXXX (mobile)
  -- 01XX XXXXXX → +2541XX XXXXXX (landline)
  IF LENGTH(cleaned) = 10 THEN
    IF cleaned LIKE '07%' THEN
      RETURN '+254' || SUBSTRING(cleaned FROM 2);
    ELSIF cleaned LIKE '01%' THEN
      RETURN '+254' || SUBSTRING(cleaned FROM 2);
    END IF;
  END IF;
  
  -- 7XX XXXXXX → +2547XX XXXXXX (mobile without leading 0)
  -- 1XX XXXXXX → +2541XX XXXXXX (landline without leading 0)
  IF LENGTH(cleaned) = 9 THEN
    IF cleaned LIKE '7%' THEN
      RETURN '+254' || cleaned;
    ELSIF cleaned LIKE '1%' THEN
      RETURN '+254' || cleaned;
    END IF;
  END IF;
  
  -- 254XXX → +254XXX (missing plus sign)
  IF cleaned LIKE '254%' AND LENGTH(cleaned) >= 12 THEN
    RETURN '+' || cleaned;
  END IF;
  
  -- Fallback: return cleaned digits (no country code inference for other formats)
  RETURN '+' || cleaned;
END;
$$;

-- ============================================================
-- GRANTS
-- ============================================================
GRANT EXECUTE ON FUNCTION public.normalize_customer_phone(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.normalize_customer_phone(TEXT) TO service_role;

-- ============================================================
-- COMMENT
-- ============================================================
COMMENT ON FUNCTION public.normalize_customer_phone(TEXT) IS 
  'Normalize phone numbers to E.164 format for canonical customer deduplication. Handles Kenyan local formats (07XX, 01XX).';

-- ============================================================
-- TEST CASES (For Manual Verification)
-- ============================================================
-- Uncomment to test normalization:
--
-- SELECT normalize_customer_phone('0712345678') as test_1;  -- Expected: +254712345678
-- SELECT normalize_customer_phone('+254712345678') as test_2;  -- Expected: +254712345678
-- SELECT normalize_customer_phone('712345678') as test_3;  -- Expected: +254712345678
-- SELECT normalize_customer_phone('254712345678') as test_4;  -- Expected: +254712345678
-- SELECT normalize_customer_phone('0112345678') as test_5;  -- Expected: +254112345678
-- SELECT normalize_customer_phone('') as test_6;  -- Expected: NULL
-- SELECT normalize_customer_phone(NULL) as test_7;  -- Expected: NULL