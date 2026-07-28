-- 1. Reconcile existing profile roles from auth.users metadata.
--    The current prevent_profile_role_change trigger unconditionally reverts
--    role changes, so drop it first, do the reconciliation as postgres, and
--    re-create the corrected version below.
DROP TRIGGER IF EXISTS prevent_profile_role_change_trg ON public.profiles;
DROP TRIGGER IF EXISTS profiles_prevent_role_change ON public.profiles;

WITH corrected AS (
  UPDATE public.profiles p
     SET role = CASE
       WHEN u.raw_user_meta_data->>'role' IN ('customer','shop_owner')
         THEN u.raw_user_meta_data->>'role'
       ELSE 'customer'
     END
    FROM auth.users u
   WHERE u.id = p.id
     AND p.role IS DISTINCT FROM CASE
       WHEN u.raw_user_meta_data->>'role' IN ('customer','shop_owner')
         THEN u.raw_user_meta_data->>'role'
       ELSE 'customer'
     END
  RETURNING p.id
)
SELECT count(*) AS profiles_reconciled FROM corrected;

-- Any lingering 'admin' role (never allowed) → customer.
UPDATE public.profiles SET role = 'customer' WHERE role NOT IN ('customer','shop_owner');

-- 2. Corrected profile role protection: only block ordinary client roles.
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
     AND current_user IN ('anon','authenticated') THEN
    NEW.role := OLD.role;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_prevent_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();

-- 3. Corrected shop trusted-field protection: block only ordinary client roles.
--    SECURITY DEFINER functions (simulate_demo_premium_upgrade, sync_shop_tier)
--    execute as the function owner (postgres), so current_user is not
--    'authenticated' inside them and the update passes through.
DROP TRIGGER IF EXISTS prevent_shop_trusted_change_trg ON public.shops;
DROP TRIGGER IF EXISTS shops_prevent_trusted_change ON public.shops;

CREATE OR REPLACE FUNCTION public.prevent_shop_trusted_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF current_user IN ('anon','authenticated') THEN
    NEW.subscription_tier := OLD.subscription_tier;
    NEW.is_verified       := OLD.is_verified;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER shops_prevent_trusted_change
  BEFORE UPDATE ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.prevent_shop_trusted_change();

-- 4. Reconcile subscription/shop tier mirrors for any drift.
UPDATE public.shops s
   SET subscription_tier = sub.tier,
       updated_at = now()
  FROM public.subscriptions sub
 WHERE sub.shop_id = s.id
   AND sub.tier IS DISTINCT FROM s.subscription_tier;