-- Give every account an authoritative "role finalized" state.
--
-- Existing accounts are locked to their current persisted role. New email/password
-- signups are finalized immediately because their requested role is supplied to the
-- auth trigger. New Google users arrive without role metadata, stay unfinalized, and
-- must complete the one-time role choice through finalize_google_signup_role().

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role_finalized boolean NOT NULL DEFAULT true;

-- Existing rows keep TRUE from the ADD COLUMN default, while future direct/default
-- inserts start unfinalized unless handle_new_user explicitly finalizes them.
ALTER TABLE public.profiles
  ALTER COLUMN role_finalized SET DEFAULT false;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  requested_role text;
  safe_role text;
  role_was_explicit boolean;
BEGIN
  requested_role := NEW.raw_user_meta_data->>'role';
  role_was_explicit := requested_role IN ('customer', 'shop_owner');
  safe_role := CASE
    WHEN role_was_explicit THEN requested_role
    ELSE 'customer'
  END;

  INSERT INTO public.profiles (id, full_name, role, role_finalized)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    safe_role,
    role_was_explicit
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$function$;

-- Keep both role and role_finalized immutable to normal browser updates.
-- SECURITY DEFINER account-finalization code executes as its function owner
-- rather than anon/authenticated, so it can perform the one-time transition.
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      NEW.role := OLD.role;
    END IF;

    IF NEW.role_finalized IS DISTINCT FROM OLD.role_finalized THEN
      NEW.role_finalized := OLD.role_finalized;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finalize_google_signup_role(p_role text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  caller_id uuid := auth.uid();
  current_role text;
  is_finalized boolean;
  google_identity_count integer := 0;
  email_identity_count integer := 0;
BEGIN
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = '42501';
  END IF;

  IF p_role NOT IN ('customer', 'shop_owner') THEN
    RAISE EXCEPTION 'Invalid account type'
      USING ERRCODE = '22023';
  END IF;

  SELECT p.role, p.role_finalized
    INTO current_role, is_finalized
  FROM public.profiles p
  WHERE p.id = caller_id
  FOR UPDATE;

  IF current_role IS NULL THEN
    RAISE EXCEPTION 'Profile not found'
      USING ERRCODE = 'P0002';
  END IF;

  -- Existing accounts are already finalized by the migration/backfill contract
  -- or by their original email/password signup. Their persisted role always wins.
  IF is_finalized THEN
    RETURN current_role;
  END IF;

  SELECT
    count(*) FILTER (WHERE i.provider = 'google')::integer,
    count(*) FILTER (WHERE i.provider = 'email')::integer
    INTO google_identity_count, email_identity_count
  FROM auth.identities i
  WHERE i.user_id = caller_id;

  IF google_identity_count < 1 OR email_identity_count > 0 THEN
    RAISE EXCEPTION 'Google signup finalization is not available for this account'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.profiles
  SET role = p_role,
      role_finalized = true
  WHERE id = caller_id
    AND role_finalized = false;

  RETURN p_role;
END;
$function$;

REVOKE ALL ON FUNCTION public.finalize_google_signup_role(text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_google_signup_role(text)
  TO authenticated;
