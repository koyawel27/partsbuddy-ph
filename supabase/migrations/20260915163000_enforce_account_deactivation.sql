-- Replace the misleading client-only "delete account" behavior with
-- a server-enforced self-deactivation contract.
--
-- Deactivation is reversible only by an administrative/support path that
-- does not exist in the app yet. It does not delete auth.users or user data.

CREATE OR REPLACE FUNCTION public.current_user_is_active()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_is_active()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_active()
  TO authenticated;

CREATE OR REPLACE FUNCTION public.deactivate_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_id uuid := auth.uid();
BEGIN
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = '42501';
  END IF;

  IF NOT public.current_user_is_active() THEN
    RAISE EXCEPTION 'Account is already deactivated'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.shops
  SET is_active = false
  WHERE owner_id = caller_id;

  UPDATE public.profiles
  SET is_active = false
  WHERE id = caller_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found'
      USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.deactivate_my_account()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.deactivate_my_account()
  TO authenticated;

-- Keep inactive users readable to themselves so the auth UI can explain
-- the deactivated state, but prevent self-reactivation and further edits.
DROP POLICY IF EXISTS "Users can update own profile"
  ON public.profiles;

CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  auth.uid() = id
  AND public.current_user_is_active()
)
WITH CHECK (
  auth.uid() = id
  AND is_active = true
);

-- Shop-owner access is server-gated by the active profile state.
DROP POLICY IF EXISTS "Owners can view own shop"
  ON public.shops;
DROP POLICY IF EXISTS "Owners can insert own shop"
  ON public.shops;
DROP POLICY IF EXISTS "Owners can update own shop"
  ON public.shops;
DROP POLICY IF EXISTS "Owners can delete own shop"
  ON public.shops;

CREATE POLICY "Owners can view own shop"
ON public.shops
FOR SELECT
TO authenticated
USING (
  auth.uid() = owner_id
  AND public.current_user_is_active()
);

CREATE POLICY "Owners can insert own shop"
ON public.shops
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = owner_id
  AND public.current_user_is_active()
);

CREATE POLICY "Owners can update own shop"
ON public.shops
FOR UPDATE
TO authenticated
USING (
  auth.uid() = owner_id
  AND public.current_user_is_active()
)
WITH CHECK (
  auth.uid() = owner_id
  AND public.current_user_is_active()
);

CREATE POLICY "Owners can delete own shop"
ON public.shops
FOR DELETE
TO authenticated
USING (
  auth.uid() = owner_id
  AND public.current_user_is_active()
);

-- Public/Rider part reads require an active parent shop.
DROP POLICY IF EXISTS "Anyone can view available parts"
  ON public.parts;

CREATE POLICY "Anyone can view available parts"
ON public.parts
FOR SELECT
USING (
  parts.is_available = true
  AND EXISTS (
    SELECT 1
    FROM public.shops s
    WHERE s.id = parts.shop_id
      AND s.is_active = true
  )
);

-- Deactivated owners cannot keep using a valid JWT to manage inventory.
DROP POLICY IF EXISTS "Owners can view own parts"
  ON public.parts;
DROP POLICY IF EXISTS "Owners can insert own parts"
  ON public.parts;
DROP POLICY IF EXISTS "Owners can update own parts"
  ON public.parts;
DROP POLICY IF EXISTS "Owners can delete own parts"
  ON public.parts;

CREATE POLICY "Owners can view own parts"
ON public.parts
FOR SELECT
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);

CREATE POLICY "Owners can insert own parts"
ON public.parts
FOR INSERT
TO authenticated
WITH CHECK (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);

CREATE POLICY "Owners can update own parts"
ON public.parts
FOR UPDATE
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
)
WITH CHECK (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);

CREATE POLICY "Owners can delete own parts"
ON public.parts
FOR DELETE
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);

-- Featured-listing owner operations also require an active profile.
DROP POLICY IF EXISTS "Owners view own featured"
  ON public.featured_listings;
DROP POLICY IF EXISTS "Owners insert own featured"
  ON public.featured_listings;
DROP POLICY IF EXISTS "Owners update own featured"
  ON public.featured_listings;

CREATE POLICY "Owners view own featured"
ON public.featured_listings
FOR SELECT
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);

CREATE POLICY "Owners insert own featured"
ON public.featured_listings
FOR INSERT
TO authenticated
WITH CHECK (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
  AND EXISTS (
    SELECT 1
    FROM public.parts p
    WHERE p.id = featured_listings.part_id
      AND p.shop_id = featured_listings.shop_id
  )
);

CREATE POLICY "Owners update own featured"
ON public.featured_listings
FOR UPDATE
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
)
WITH CHECK (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
  AND EXISTS (
    SELECT 1
    FROM public.parts p
    WHERE p.id = featured_listings.part_id
      AND p.shop_id = featured_listings.shop_id
  )
);

-- Do not expose active featured records for an inactive shop.
DROP POLICY IF EXISTS "Anyone view active featured"
  ON public.featured_listings;

CREATE POLICY "Anyone view active featured"
ON public.featured_listings
FOR SELECT
USING (
  is_active = true
  AND ends_at > now()
  AND EXISTS (
    SELECT 1
    FROM public.shops s
    WHERE s.id = featured_listings.shop_id
      AND s.is_active = true
  )
);

DROP POLICY IF EXISTS "Owners view own subscription"
  ON public.subscriptions;

CREATE POLICY "Owners view own subscription"
ON public.subscriptions
FOR SELECT
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);

-- Storage mutations are blocked for deactivated accounts.
DROP POLICY IF EXISTS "Auth upload shop logos"
  ON storage.objects;
DROP POLICY IF EXISTS "Auth update own shop logos"
  ON storage.objects;
DROP POLICY IF EXISTS "Auth delete own shop logos"
  ON storage.objects;
DROP POLICY IF EXISTS "Auth upload part photos"
  ON storage.objects;
DROP POLICY IF EXISTS "Auth update own part photos"
  ON storage.objects;
DROP POLICY IF EXISTS "Auth delete own part photos"
  ON storage.objects;

CREATE POLICY "Auth upload shop logos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  public.current_user_is_active()
  AND bucket_id = 'shop-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Auth update own shop logos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  public.current_user_is_active()
  AND bucket_id = 'shop-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  public.current_user_is_active()
  AND bucket_id = 'shop-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Auth delete own shop logos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  public.current_user_is_active()
  AND bucket_id = 'shop-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Auth upload part photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  public.current_user_is_active()
  AND bucket_id = 'part-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Auth update own part photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  public.current_user_is_active()
  AND bucket_id = 'part-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  public.current_user_is_active()
  AND bucket_id = 'part-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Auth delete own part photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  public.current_user_is_active()
  AND bucket_id = 'part-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- SECURITY DEFINER RPCs callable by authenticated users bypass table RLS,
-- so they must enforce the account-active state explicitly.

CREATE OR REPLACE FUNCTION public.get_shop_analytics(
  p_shop_id uuid,
  p_period text DEFAULT '7d'::text
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  period_start timestamptz;
  prev_start timestamptz;
  result json;
BEGIN
  IF auth.uid() IS NULL OR NOT public.current_user_is_active() THEN
    RAISE EXCEPTION 'Unauthorized'
      USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.shops
    WHERE id = p_shop_id
      AND owner_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized'
      USING ERRCODE = '42501';
  END IF;

  period_start := CASE p_period
    WHEN '30d' THEN now() - interval '30 days'
    WHEN '90d' THEN now() - interval '90 days'
    ELSE now() - interval '7 days'
  END;
  prev_start := period_start - (now() - period_start);

  SELECT json_build_object(
    'total_views', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'shop_view'
        AND created_at >= period_start
    ),
    'total_views_prev', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'shop_view'
        AND created_at >= prev_start
        AND created_at < period_start
    ),
    'part_views', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'part_view'
        AND created_at >= period_start
    ),
    'part_views_prev', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'part_view'
        AND created_at >= prev_start
        AND created_at < period_start
    ),
    'search_appearances', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'search_appearance'
        AND created_at >= period_start
    ),
    'search_appearances_prev', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'search_appearance'
        AND created_at >= prev_start
        AND created_at < period_start
    ),
    'direction_clicks', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'direction_click'
        AND created_at >= period_start
    ),
    'call_clicks', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'call_click'
        AND created_at >= period_start
    ),
    'viber_clicks', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'viber_click'
        AND created_at >= period_start
    ),
    'favorites_added', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type = 'favorite_added'
        AND created_at >= period_start
    ),
    'actions_prev', (
      SELECT count(*)
      FROM public.analytics_events
      WHERE shop_id = p_shop_id
        AND event_type IN ('direction_click','call_click','viber_click')
        AND created_at >= prev_start
        AND created_at < period_start
    ),
    'top_parts', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (
        SELECT p.id, p.name, p.photo_urls, count(*)::int AS views
        FROM public.analytics_events ae
        JOIN public.parts p ON ae.part_id = p.id
        WHERE ae.shop_id = p_shop_id
          AND ae.event_type = 'part_view'
          AND ae.created_at >= period_start
        GROUP BY p.id, p.name, p.photo_urls
        ORDER BY views DESC
        LIMIT 5
      ) t
    ),
    'period_start', period_start,
    'period_end', now()
  ) INTO result;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_shop_analytics(uuid, text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_shop_analytics(uuid, text)
  TO authenticated;

CREATE OR REPLACE FUNCTION public.simulate_demo_cancel_subscription()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated'
      USING ERRCODE = '28000';
  END IF;

  IF NOT public.current_user_is_active() THEN
    RAISE EXCEPTION 'Account deactivated'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.subscriptions s
  SET cancel_at_period_end = true,
      updated_at = now()
  FROM public.shops sh
  WHERE s.shop_id = sh.id
    AND sh.owner_id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.simulate_demo_cancel_subscription()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_demo_cancel_subscription()
  TO authenticated;

CREATE OR REPLACE FUNCTION public.simulate_demo_premium_upgrade()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id uuid;
  v_now timestamptz := now();
  v_end timestamptz := now() + interval '30 days';
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated'
      USING ERRCODE = '28000';
  END IF;

  IF NOT public.current_user_is_active() THEN
    RAISE EXCEPTION 'Account deactivated'
      USING ERRCODE = '42501';
  END IF;

  SELECT id
  INTO v_shop_id
  FROM public.shops
  WHERE owner_id = auth.uid()
  LIMIT 1;

  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'No shop for current user'
      USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.subscriptions (
    shop_id,
    tier,
    status,
    started_at,
    current_period_end,
    cancel_at_period_end
  )
  VALUES (
    v_shop_id,
    'premium',
    'active',
    v_now,
    v_end,
    false
  )
  ON CONFLICT (shop_id) DO UPDATE
  SET tier = 'premium',
      status = 'active',
      started_at = v_now,
      current_period_end = v_end,
      cancel_at_period_end = false,
      updated_at = v_now;

  UPDATE public.shops
  SET subscription_tier = 'premium',
      updated_at = v_now
  WHERE id = v_shop_id;

  INSERT INTO public.notifications (
    user_id,
    type,
    title,
    body
  )
  VALUES (
    auth.uid(),
    'subscription',
    'Welcome to Premium!',
    'Your shop is now on the Premium plan (demo). Enjoy unlimited listings and priority placement.'
  );

  RETURN json_build_object(
    'shop_id', v_shop_id,
    'tier', 'premium',
    'current_period_end', v_end
  );
END;
$$;

REVOKE ALL ON FUNCTION public.simulate_demo_premium_upgrade()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_demo_premium_upgrade()
  TO authenticated;
