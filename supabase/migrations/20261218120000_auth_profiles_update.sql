-- ============================================================================
-- Auth & Profile Enhancements
-- Adds business_type for B2B buyers and hardens handle_new_user()
-- Public signups can NEVER self-assign 'admin' role.
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS business_type TEXT;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_type TEXT;
  assigned_role public.user_role;
BEGIN
  requested_type := COALESCE(NEW.raw_user_meta_data->>'account_type', 'customer');

  -- Only allow 'customer' or 'b2b_buyer' from self-registration; never 'admin'.
  IF requested_type = 'b2b_buyer' THEN
    assigned_role := 'b2b_buyer';
  ELSE
    assigned_role := 'customer';
  END IF;

  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    phone,
    company_name,
    country,
    business_type,
    role
  )
  VALUES (
    NEW.id,
    NEW.email,
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'full_name', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'phone', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'company_name', '')), ''),
    COALESCE(NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'country', '')), ''), 'India'),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'business_type', '')), ''),
    assigned_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;
