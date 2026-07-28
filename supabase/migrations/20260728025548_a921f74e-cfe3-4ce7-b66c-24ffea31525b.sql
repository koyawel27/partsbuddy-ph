
-- 1. Sanitize signup role assignment (only customer/shop_owner allowed)
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  requested_role text;
  safe_role text;
BEGIN
  requested_role := NEW.raw_user_meta_data->>'role';
  safe_role := CASE
    WHEN requested_role IN ('customer', 'shop_owner') THEN requested_role
    ELSE 'customer'
  END;
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    safe_role
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $function$;

-- 2. Block role escalation on profiles via BEFORE UPDATE trigger
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    NEW.role := OLD.role;
  END IF;
  RETURN NEW;
END; $function$;

DROP TRIGGER IF EXISTS profiles_prevent_role_change ON public.profiles;
CREATE TRIGGER profiles_prevent_role_change
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();

-- 3. Block shop tier/verification changes from clients
CREATE OR REPLACE FUNCTION public.prevent_shop_trusted_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  NEW.subscription_tier := OLD.subscription_tier;
  NEW.is_verified := OLD.is_verified;
  RETURN NEW;
END; $function$;

DROP TRIGGER IF EXISTS shops_prevent_trusted_change ON public.shops;
CREATE TRIGGER shops_prevent_trusted_change
BEFORE UPDATE ON public.shops
FOR EACH ROW EXECUTE FUNCTION public.prevent_shop_trusted_change();

-- 4. Lock down subscriptions: remove direct client insert/update
DROP POLICY IF EXISTS "Owners insert own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Owners update own subscription" ON public.subscriptions;
REVOKE INSERT, UPDATE, DELETE ON public.subscriptions FROM authenticated, anon;
GRANT SELECT ON public.subscriptions TO authenticated;

-- 5. Demo-only Premium upgrade RPC
CREATE OR REPLACE FUNCTION public.simulate_demo_premium_upgrade()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_shop_id uuid;
  v_now timestamptz := now();
  v_end timestamptz := now() + interval '30 days';
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;

  SELECT id INTO v_shop_id FROM public.shops WHERE owner_id = auth.uid() LIMIT 1;
  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'No shop for current user' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.subscriptions (shop_id, tier, status, started_at, current_period_end, cancel_at_period_end)
  VALUES (v_shop_id, 'premium', 'active', v_now, v_end, false)
  ON CONFLICT (shop_id) DO UPDATE
    SET tier = 'premium',
        status = 'active',
        started_at = v_now,
        current_period_end = v_end,
        cancel_at_period_end = false,
        updated_at = v_now;

  UPDATE public.shops SET subscription_tier = 'premium', updated_at = v_now WHERE id = v_shop_id;

  INSERT INTO public.notifications (user_id, type, title, body)
  VALUES (auth.uid(), 'subscription', 'Welcome to Premium!',
    'Your shop is now on the Premium plan (demo). Enjoy unlimited listings and priority placement.');

  RETURN json_build_object('shop_id', v_shop_id, 'tier', 'premium', 'current_period_end', v_end);
END; $function$;

-- Demo cancel (flag cancel_at_period_end for own shop)
CREATE OR REPLACE FUNCTION public.simulate_demo_cancel_subscription()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;
  UPDATE public.subscriptions s
    SET cancel_at_period_end = true, updated_at = now()
   FROM public.shops sh
   WHERE s.shop_id = sh.id AND sh.owner_id = auth.uid();
END; $function$;

-- 6. Lock down function execution privileges
REVOKE ALL ON FUNCTION public.ensure_shop_subscription() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_shop_tier() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_part_limit() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_low_stock() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_new_stock() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_profile_role_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_shop_trusted_change() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.get_shop_analytics(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_shop_analytics(uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.simulate_demo_premium_upgrade() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_demo_premium_upgrade() TO authenticated;
REVOKE ALL ON FUNCTION public.simulate_demo_cancel_subscription() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_demo_cancel_subscription() TO authenticated;
