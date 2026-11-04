-- Restore-only schema snapshot from the verified 2026-11-03 Lovable export.
-- Target: new isolated Partrove project; not an incremental migration.
-- Do not replay this snapshot after the historical root migrations.
-- Omits Lovable sandbox-role ACLs, managed-role default ACLs, ownership,
-- platform-managed schema definitions, sessions, secrets, and storage object rows.
DO $restore_guard$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r') OR EXISTS (SELECT 1 FROM auth.users) THEN
    RAISE EXCEPTION 'Partrove restore requires an empty isolated destination';
  END IF;
END $restore_guard$;
SET LOCAL check_function_bodies = false;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.6 (Debian 18.6-3)


--
-- Name: check_part_limit(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_part_limit() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  part_count integer;
  shop_tier text;
BEGIN
  SELECT tier INTO shop_tier FROM public.subscriptions WHERE shop_id = NEW.shop_id;
  IF shop_tier IS NULL THEN
    SELECT subscription_tier INTO shop_tier FROM public.shops WHERE id = NEW.shop_id;
  END IF;
  IF shop_tier = 'free' THEN
    SELECT count(*) INTO part_count FROM public.parts WHERE shop_id = NEW.shop_id;
    IF part_count >= 50 THEN
      RAISE EXCEPTION 'Free plan limit reached. Upgrade to add more parts.' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END; $$;


--
-- Name: current_user_is_active(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.current_user_is_active() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_active = true
  );
$$;


--
-- Name: deactivate_my_account(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.deactivate_my_account() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  caller_id uuid := auth.uid();
begin
  if caller_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = caller_id
  ) then
    raise exception 'Profile not found'
      using errcode = 'P0002';
  end if;

  update public.shops
  set is_active = false
  where owner_id = caller_id;

  update public.profiles
  set
    is_active = false,
    updated_at = now()
  where id = caller_id;
end;
$$;


--
-- Name: enforce_featured_listing_part_shop(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.enforce_featured_listing_part_shop() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.parts p
    WHERE p.id = NEW.part_id
      AND p.shop_id = NEW.shop_id
  ) THEN
    RAISE EXCEPTION 'Featured listing part does not belong to shop'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: ensure_shop_subscription(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ensure_shop_subscription() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.subscriptions(shop_id, tier, status)
  VALUES (NEW.id, COALESCE(NEW.subscription_tier, 'free'), 'active')
  ON CONFLICT (shop_id) DO NOTHING;
  RETURN NEW;
END; $$;


--
-- Name: finalize_google_signup_role(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.finalize_google_signup_role(p_role text) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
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
$$;


--
-- Name: get_shop_analytics(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_shop_analytics(p_shop_id uuid, p_period text DEFAULT '7d'::text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  period_start timestamptz;
  prev_start timestamptz;
  period_days integer;
  result json;
begin
  if auth.uid() is null or not public.current_user_is_active() then
    raise exception 'Unauthorized'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.shops
    where id = p_shop_id
      and owner_id = auth.uid()
  ) then
    raise exception 'Unauthorized'
      using errcode = '42501';
  end if;

  period_days := case p_period
    when '30d' then 30
    when '90d' then 90
    else 7
  end;

  period_start := date_trunc('day', now()) - ((period_days - 1) * interval '1 day');
  prev_start := period_start - (period_days * interval '1 day');

  select json_build_object(
    'total_views',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'shop_view'
          and created_at >= period_start
      ),

    'total_views_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'shop_view'
          and created_at >= prev_start
          and created_at < period_start
      ),

    'part_views',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'part_view'
          and created_at >= period_start
      ),

    'part_views_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'part_view'
          and created_at >= prev_start
          and created_at < period_start
      ),

    'search_appearances',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'search_appearance'
          and created_at >= period_start
      ),

    'search_appearances_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'search_appearance'
          and created_at >= prev_start
          and created_at < period_start
      ),

    'direction_clicks',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'direction_click'
          and created_at >= period_start
      ),

    'call_clicks',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'call_click'
          and created_at >= period_start
      ),

    'viber_clicks',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'viber_click'
          and created_at >= period_start
      ),

    'favorites_added',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'favorite_added'
          and created_at >= period_start
      ),

    'actions_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type in ('direction_click', 'call_click', 'viber_click')
          and created_at >= prev_start
          and created_at < period_start
      ),

    'top_parts',
      (
        select coalesce(json_agg(row_to_json(t)), '[]'::json)
        from (
          select
            p.id,
            p.name,
            p.photo_urls,
            count(*)::int as views
          from public.analytics_events ae
          join public.parts p on ae.part_id = p.id
          where ae.shop_id = p_shop_id
            and ae.event_type = 'part_view'
            and ae.created_at >= period_start
          group by p.id, p.name, p.photo_urls
          order by views desc
          limit 5
        ) t
      ),

    'performance_series',
      (
        select coalesce(json_agg(row_to_json(series_row) order by series_row.day), '[]'::json)
        from (
          select
            d.day::date as day,
            count(*) filter (where ae.event_type = 'shop_view')::int as shop_views,
            count(*) filter (where ae.event_type = 'part_view')::int as part_views,
            count(*) filter (where ae.event_type = 'search_appearance')::int as search_impressions
          from generate_series(
            date_trunc('day', period_start),
            date_trunc('day', now()),
            interval '1 day'
          ) as d(day)
          left join public.analytics_events ae
            on ae.shop_id = p_shop_id
           and ae.created_at >= d.day
           and ae.created_at < d.day + interval '1 day'
           and ae.event_type in ('shop_view', 'part_view', 'search_appearance')
          group by d.day
        ) series_row
      ),

    'period_start', period_start,
    'period_end', now()
  )
  into result;

  return result;
end;
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  requested_role text;
  safe_role text;
  role_was_explicit boolean;
BEGIN
  requested_role := NEW.raw_user_meta_data->>'role';
  role_was_explicit := COALESCE(requested_role IN ('customer', 'shop_owner'), false);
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
$$;


--
-- Name: notify_low_stock(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_low_stock() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.quantity <= NEW.low_stock_threshold
     AND (OLD.quantity IS NULL OR OLD.quantity > OLD.low_stock_threshold) THEN
    INSERT INTO public.notifications (user_id, type, title, body, metadata)
    SELECT s.owner_id, 'low_stock',
      'Low stock alert',
      NEW.name || ' is running low (' || NEW.quantity || ' left)',
      jsonb_build_object('part_id', NEW.id, 'part_name', NEW.name, 'quantity', NEW.quantity)
    FROM public.shops s
    WHERE s.id = NEW.shop_id
      AND COALESCE((SELECT low_stock_notifications FROM public.profiles WHERE id = s.owner_id), true) = true;
  END IF;
  RETURN NEW;
END; $$;


--
-- Name: notify_new_stock(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_new_stock() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  s_name text;
BEGIN
  IF NEW.quantity <= 0 OR NEW.is_available IS NOT TRUE THEN
    RETURN NEW;
  END IF;

  SELECT name
    INTO s_name
    FROM public.shops
   WHERE id = NEW.shop_id
     AND is_active = true;

  IF s_name IS NULL THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, metadata)
  SELECT
    f.user_id,
    'new_stock',
    'New part available',
    s_name || ' just listed: ' || NEW.name,
    jsonb_build_object(
      'part_id', NEW.id,
      'shop_id', NEW.shop_id,
      'part_name', NEW.name
    )
  FROM public.favorites f
  JOIN public.profiles p ON p.id = f.user_id
  WHERE f.shop_id = NEW.shop_id
    AND p.role = 'customer'
    AND p.is_active = true
    AND COALESCE(p.notification_prefs -> 'new_stock', 'true'::jsonb) = 'true'::jsonb;

  RETURN NEW;
END;
$$;


--
-- Name: parts_availability_from_qty(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.parts_availability_from_qty() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.is_available := NEW.quantity > 0;
  RETURN NEW;
END;
$$;


--
-- Name: prevent_profile_role_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_profile_role_change() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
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
$$;


--
-- Name: prevent_shop_trusted_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_shop_trusted_change() RETURNS trigger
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


--
-- Name: reactivate_my_account(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.reactivate_my_account() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  caller_id uuid := auth.uid();
begin
  if caller_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = caller_id
  ) then
    raise exception 'Profile not found'
      using errcode = 'P0002';
  end if;

  update public.profiles
  set
    is_active = true,
    updated_at = now()
  where id = caller_id;
end;
$$;


--
-- Name: search_parts_nearby(text, double precision, double precision, double precision, text, text, numeric, numeric, text, integer, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.search_parts_nearby(search_query text DEFAULT NULL::text, user_lat double precision DEFAULT NULL::double precision, user_lng double precision DEFAULT NULL::double precision, radius_km double precision DEFAULT 25, category_filter text DEFAULT NULL::text, condition_filter text DEFAULT NULL::text, min_price numeric DEFAULT NULL::numeric, max_price numeric DEFAULT NULL::numeric, sort_by text DEFAULT 'nearest'::text, page_number integer DEFAULT 1, page_size integer DEFAULT 20) RETURNS TABLE(part_id uuid, part_name text, part_description text, part_category text, part_price numeric, part_quantity integer, part_condition text, part_brand text, part_photo_urls text[], part_compatible_models text[], part_created_at timestamp with time zone, shop_id uuid, shop_name text, shop_address text, shop_phone text, shop_viber_number text, shop_latitude double precision, shop_longitude double precision, shop_logo_url text, shop_is_verified boolean, distance_km double precision, is_featured boolean, shop_tier text)
    LANGUAGE plpgsql STABLE
    SET search_path TO 'public', 'extensions'
    AS $$
DECLARE
  normalized_query text;
  prefix_query tsquery;
  search_terms text[];
BEGIN
  normalized_query := lower(btrim(coalesce(search_query, '')));

  IF normalized_query <> '' THEN
    search_terms := tsvector_to_array(
      to_tsvector('english', normalized_query)
    );

    IF cardinality(search_terms) > 0 THEN
      prefix_query := to_tsquery(
        'english',
        array_to_string(
          ARRAY(
            SELECT quote_literal(term) || ':*'
            FROM unnest(search_terms) AS term
          ),
          ' & '
        )
      );
    END IF;
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.name,
    p.description,
    p.category,
    p.price,
    p.quantity,
    p.condition,
    p.brand,
    p.photo_urls,
    p.compatible_models,
    p.created_at,
    s.id,
    s.name,
    s.address,
    s.phone,
    s.viber_number,
    s.latitude,
    s.longitude,
    s.logo_url,
    s.is_verified,

    CASE
      WHEN user_lat IS NOT NULL
        AND user_lng IS NOT NULL
        AND s.location IS NOT NULL
      THEN
        round(
          (
            extensions.ST_Distance(
              s.location,
              extensions.ST_SetSRID(
                extensions.ST_MakePoint(user_lng, user_lat),
                4326
              )::extensions.geography
            ) / 1000
          )::numeric,
          1
        )::double precision
      ELSE NULL
    END AS distance_km,

    EXISTS (
      SELECT 1
      FROM public.featured_listings fl
      WHERE fl.part_id = p.id
        AND fl.is_active = true
        AND fl.ends_at > now()
    ) AS is_featured,

    COALESCE(s.subscription_tier, 'free') AS shop_tier

  FROM public.parts p
  JOIN public.shops s
    ON p.shop_id = s.id

  WHERE p.is_available = true
    AND p.quantity > 0
    AND s.is_active = true

    AND (
      normalized_query = ''
      OR (
        length(normalized_query) >= 2
        AND (
          lower(p.name) LIKE '%' || normalized_query || '%'

          OR lower(coalesce(p.brand, ''))
             LIKE '%' || normalized_query || '%'

          OR EXISTS (
            SELECT 1
            FROM unnest(
              coalesce(p.compatible_models, ARRAY[]::text[])
            ) AS model
            WHERE lower(model)
              LIKE '%' || normalized_query || '%'
          )

          OR (
            prefix_query IS NOT NULL
            AND p.search_vector @@ prefix_query
          )
        )
      )
    )

    AND (
      category_filter IS NULL
      OR p.category = category_filter
    )

    AND (
      condition_filter IS NULL
      OR p.condition = condition_filter
    )

    AND (
      min_price IS NULL
      OR p.price >= min_price
    )

    AND (
      max_price IS NULL
      OR p.price <= max_price
    )

    AND (
      user_lat IS NULL
      OR user_lng IS NULL
      OR s.location IS NULL
      OR extensions.ST_DWithin(
        s.location,
        extensions.ST_SetSRID(
          extensions.ST_MakePoint(user_lng, user_lat),
          4326
        )::extensions.geography,
        radius_km * 1000
      )
    )

  ORDER BY
    CASE
      WHEN normalized_query = '' THEN 0
      WHEN lower(p.name) = normalized_query THEN 1000
      WHEN prefix_query IS NOT NULL
        AND to_tsvector('english', p.name) @@ prefix_query THEN 900
      WHEN lower(p.name) LIKE '%' || normalized_query || '%' THEN 800
      WHEN lower(coalesce(p.brand, '')) = normalized_query THEN 750
      WHEN prefix_query IS NOT NULL
        AND to_tsvector('english', coalesce(p.brand, '')) @@ prefix_query THEN 700
      WHEN lower(coalesce(p.brand, '')) LIKE '%' || normalized_query || '%' THEN 650
      WHEN EXISTS (
        SELECT 1
        FROM unnest(coalesce(p.compatible_models, ARRAY[]::text[])) AS model
        WHERE lower(model) = normalized_query
      ) THEN 600
      WHEN prefix_query IS NOT NULL
        AND EXISTS (
          SELECT 1
          FROM unnest(coalesce(p.compatible_models, ARRAY[]::text[])) AS model
          WHERE to_tsvector('english', model) @@ prefix_query
        ) THEN 550
      WHEN EXISTS (
        SELECT 1
        FROM unnest(coalesce(p.compatible_models, ARRAY[]::text[])) AS model
        WHERE lower(model) LIKE '%' || normalized_query || '%'
      ) THEN 500
      WHEN prefix_query IS NOT NULL
        AND p.search_vector @@ prefix_query THEN 400
      ELSE 0
    END DESC,

    EXISTS (
      SELECT 1
      FROM public.featured_listings fl
      WHERE fl.part_id = p.id
        AND fl.is_active = true
        AND fl.ends_at > now()
    ) DESC,

    CASE
      WHEN s.subscription_tier = 'premium' THEN 0
      ELSE 1
    END ASC,

    CASE WHEN sort_by = 'price_asc' THEN p.price END ASC,
    CASE WHEN sort_by = 'price_desc' THEN p.price END DESC,
    CASE WHEN sort_by = 'newest' THEN p.created_at END DESC,

    CASE
      WHEN sort_by = 'nearest'
        AND user_lat IS NOT NULL
        AND user_lng IS NOT NULL
        AND s.location IS NOT NULL
      THEN extensions.ST_Distance(
        s.location,
        extensions.ST_SetSRID(
          extensions.ST_MakePoint(user_lng, user_lat),
          4326
        )::extensions.geography
      )
    END ASC NULLS LAST,

    p.created_at DESC

  LIMIT page_size
  OFFSET (page_number - 1) * page_size;
END;
$$;


--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;


--
-- Name: simulate_demo_cancel_subscription(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.simulate_demo_cancel_subscription() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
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


--
-- Name: simulate_demo_premium_upgrade(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.simulate_demo_premium_upgrade() RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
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

  INSERT INTO public.subscriptions (shop_id, tier, status, started_at, current_period_end, cancel_at_period_end)
  VALUES (v_shop_id, 'premium', 'active', v_now, v_end, false)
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

  INSERT INTO public.notifications (user_id, type, title, body)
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


--
-- Name: sync_shop_tier(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sync_shop_tier() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  UPDATE public.shops SET subscription_tier = NEW.tier WHERE id = NEW.shop_id;
  RETURN NEW;
END; $$;


--
-- Name: update_parts_search_vector(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_parts_search_vector() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.search_vector = to_tsvector('english',
    coalesce(NEW.name, '') || ' ' ||
    coalesce(NEW.description, '') || ' ' ||
    coalesce(NEW.brand, '') || ' ' ||
    array_to_string(NEW.compatible_models, ' ')
  );
  RETURN NEW;
END;
$$;


--
-- Name: update_shop_location(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_shop_location() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public', 'extensions'
    AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location = extensions.ST_SetSRID(extensions.ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::extensions.geography;
  ELSE
    NEW.location = NULL;
  END IF;
  RETURN NEW;
END;
$$;




--
-- Name: analytics_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.analytics_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    shop_id uuid,
    part_id uuid,
    event_type text NOT NULL,
    viewer_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT analytics_events_event_type_check CHECK ((event_type = ANY (ARRAY['shop_view'::text, 'part_view'::text, 'search_appearance'::text, 'direction_click'::text, 'call_click'::text, 'viber_click'::text, 'favorite_added'::text])))
);


--
-- Name: favorites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.favorites (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    shop_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: featured_listings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.featured_listings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    part_id uuid NOT NULL,
    shop_id uuid NOT NULL,
    starts_at timestamp with time zone DEFAULT now() NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT notifications_type_check CHECK ((type = ANY (ARRAY['low_stock'::text, 'new_stock'::text, 'subscription'::text, 'promotion'::text, 'system'::text])))
);


--
-- Name: parts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    shop_id uuid NOT NULL,
    name text NOT NULL,
    description text,
    category text NOT NULL,
    price numeric(10,2) NOT NULL,
    quantity integer DEFAULT 0 NOT NULL,
    low_stock_threshold integer DEFAULT 5 NOT NULL,
    condition text DEFAULT 'new'::text NOT NULL,
    compatible_models text[] DEFAULT '{}'::text[] NOT NULL,
    brand text,
    photo_urls text[] DEFAULT '{}'::text[] NOT NULL,
    is_available boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    search_vector tsvector,
    CONSTRAINT parts_availability_matches_quantity CHECK ((is_available = (quantity > 0))),
    CONSTRAINT parts_category_check CHECK ((category = ANY (ARRAY['engine'::text, 'electrical'::text, 'body'::text, 'suspension'::text, 'brakes'::text, 'tires'::text, 'accessories'::text, 'consumables'::text, 'other'::text]))),
    CONSTRAINT parts_condition_check CHECK ((condition = ANY (ARRAY['new'::text, 'used'::text, 'refurbished'::text]))),
    CONSTRAINT parts_price_check CHECK (((price > (0)::numeric) AND (price <= 999999.99))),
    CONSTRAINT parts_quantity_check CHECK ((quantity >= 0))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    full_name text NOT NULL,
    role text NOT NULL,
    phone text,
    avatar_url text,
    is_active boolean DEFAULT true NOT NULL,
    low_stock_notifications boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    notification_prefs jsonb DEFAULT '{}'::jsonb NOT NULL,
    role_finalized boolean DEFAULT false NOT NULL,
    province text,
    city_municipality text,
    barangay text,
    CONSTRAINT profiles_role_check CHECK ((role = ANY (ARRAY['customer'::text, 'shop_owner'::text, 'admin'::text])))
);


--
-- Name: shops; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shops (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid NOT NULL,
    name text NOT NULL,
    description text,
    address text NOT NULL,
    latitude double precision,
    longitude double precision,
    phone text,
    viber_number text,
    operating_hours jsonb DEFAULT '{}'::jsonb NOT NULL,
    logo_url text,
    is_verified boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    subscription_tier text DEFAULT 'free'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    location extensions.geography(Point,4326),
    facebook_url text,
    CONSTRAINT shops_coords_paired CHECK ((((latitude IS NULL) AND (longitude IS NULL)) OR ((latitude IS NOT NULL) AND (longitude IS NOT NULL)))),
    CONSTRAINT shops_lat_range CHECK (((latitude IS NULL) OR ((latitude >= ('-90'::integer)::double precision) AND (latitude <= (90)::double precision)))),
    CONSTRAINT shops_lng_range CHECK (((longitude IS NULL) OR ((longitude >= ('-180'::integer)::double precision) AND (longitude <= (180)::double precision)))),
    CONSTRAINT shops_subscription_tier_check CHECK ((subscription_tier = ANY (ARRAY['free'::text, 'premium'::text])))
);


--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    shop_id uuid NOT NULL,
    tier text DEFAULT 'free'::text NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    current_period_end timestamp with time zone,
    cancel_at_period_end boolean DEFAULT false NOT NULL,
    stripe_customer_id text,
    stripe_subscription_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT subscriptions_status_check CHECK ((status = ANY (ARRAY['active'::text, 'cancelled'::text, 'expired'::text, 'past_due'::text]))),
    CONSTRAINT subscriptions_tier_check CHECK ((tier = ANY (ARRAY['free'::text, 'premium'::text])))
);


--
-- Name: analytics_events analytics_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_pkey PRIMARY KEY (id);


--
-- Name: favorites favorites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_pkey PRIMARY KEY (id);


--
-- Name: favorites favorites_user_id_shop_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_user_id_shop_id_key UNIQUE (user_id, shop_id);


--
-- Name: featured_listings featured_listings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.featured_listings
    ADD CONSTRAINT featured_listings_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: parts parts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parts
    ADD CONSTRAINT parts_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: shops shops_owner_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT shops_owner_id_key UNIQUE (owner_id);


--
-- Name: shops shops_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT shops_pkey PRIMARY KEY (id);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (id);


--
-- Name: subscriptions subscriptions_shop_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_shop_id_key UNIQUE (shop_id);


--
-- Name: idx_analytics_part; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_analytics_part ON public.analytics_events USING btree (part_id, created_at DESC);


--
-- Name: idx_analytics_shop; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_analytics_shop ON public.analytics_events USING btree (shop_id, created_at DESC);


--
-- Name: idx_favorites_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_favorites_user ON public.favorites USING btree (user_id);


--
-- Name: idx_featured_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_featured_active ON public.featured_listings USING btree (part_id) WHERE (is_active = true);


--
-- Name: idx_notifications_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user ON public.notifications USING btree (user_id, created_at DESC);


--
-- Name: idx_parts_search; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_parts_search ON public.parts USING gin (search_vector);


--
-- Name: idx_shops_location; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_shops_location ON public.shops USING gist (location);


--
-- Name: parts_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX parts_created_at_idx ON public.parts USING btree (created_at DESC);


--
-- Name: parts_shop_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX parts_shop_id_idx ON public.parts USING btree (shop_id);


--
-- Name: parts enforce_part_limit; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER enforce_part_limit BEFORE INSERT ON public.parts FOR EACH ROW EXECUTE FUNCTION public.check_part_limit();


--
-- Name: featured_listings featured_listing_part_shop_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER featured_listing_part_shop_guard BEFORE INSERT OR UPDATE OF part_id, shop_id ON public.featured_listings FOR EACH ROW EXECUTE FUNCTION public.enforce_featured_listing_part_shop();


--
-- Name: parts parts_availability; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER parts_availability BEFORE INSERT OR UPDATE OF quantity ON public.parts FOR EACH ROW EXECUTE FUNCTION public.parts_availability_from_qty();


--
-- Name: parts parts_low_stock_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER parts_low_stock_trigger AFTER UPDATE OF quantity ON public.parts FOR EACH ROW EXECUTE FUNCTION public.notify_low_stock();


--
-- Name: parts parts_new_stock_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER parts_new_stock_trigger AFTER INSERT ON public.parts FOR EACH ROW EXECUTE FUNCTION public.notify_new_stock();


--
-- Name: parts parts_search_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER parts_search_trigger BEFORE INSERT OR UPDATE ON public.parts FOR EACH ROW EXECUTE FUNCTION public.update_parts_search_vector();


--
-- Name: parts parts_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER parts_updated_at BEFORE UPDATE ON public.parts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: profiles profiles_prevent_role_change; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER profiles_prevent_role_change BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();


--
-- Name: profiles profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: shops shop_location_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER shop_location_trigger BEFORE INSERT OR UPDATE OF latitude, longitude ON public.shops FOR EACH ROW EXECUTE FUNCTION public.update_shop_location();


--
-- Name: shops shops_ensure_subscription; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER shops_ensure_subscription AFTER INSERT ON public.shops FOR EACH ROW EXECUTE FUNCTION public.ensure_shop_subscription();


--
-- Name: shops shops_prevent_trusted_change; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER shops_prevent_trusted_change BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.prevent_shop_trusted_change();


--
-- Name: shops shops_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER shops_updated_at BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: subscriptions subscriptions_sync_shop_tier; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER subscriptions_sync_shop_tier AFTER INSERT OR UPDATE OF tier ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.sync_shop_tier();


--
-- Name: subscriptions subscriptions_touch; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER subscriptions_touch BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: analytics_events analytics_events_part_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_part_id_fkey FOREIGN KEY (part_id) REFERENCES public.parts(id) ON DELETE CASCADE;


--
-- Name: analytics_events analytics_events_shop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: analytics_events analytics_events_viewer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_viewer_id_fkey FOREIGN KEY (viewer_id) REFERENCES public.profiles(id) ON DELETE SET NULL;


--
-- Name: favorites favorites_shop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: favorites favorites_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: featured_listings featured_listings_part_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.featured_listings
    ADD CONSTRAINT featured_listings_part_id_fkey FOREIGN KEY (part_id) REFERENCES public.parts(id) ON DELETE CASCADE;


--
-- Name: featured_listings featured_listings_shop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.featured_listings
    ADD CONSTRAINT featured_listings_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: parts parts_shop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parts
    ADD CONSTRAINT parts_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: shops shops_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT shops_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: subscriptions subscriptions_shop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shops Anyone can view active shops; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active shops" ON public.shops FOR SELECT USING ((is_active = true));


--
-- Name: parts Anyone can view available parts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view available parts" ON public.parts FOR SELECT USING (((is_available = true) AND (EXISTS ( SELECT 1
   FROM public.shops s
  WHERE ((s.id = parts.shop_id) AND (s.is_active = true))))));


--
-- Name: featured_listings Anyone view active featured; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone view active featured" ON public.featured_listings FOR SELECT USING (((is_active = true) AND (ends_at > now()) AND (EXISTS ( SELECT 1
   FROM public.shops s
  WHERE ((s.id = featured_listings.shop_id) AND (s.is_active = true))))));


--
-- Name: analytics_events Authed can log events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authed can log events" ON public.analytics_events FOR INSERT TO authenticated WITH CHECK (((auth.uid() = viewer_id) AND public.current_user_is_active()));


--
-- Name: parts Owners can delete own parts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can delete own parts" ON public.parts FOR DELETE TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: shops Owners can delete own shop; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can delete own shop" ON public.shops FOR DELETE TO authenticated USING (((auth.uid() = owner_id) AND public.current_user_is_active()));


--
-- Name: parts Owners can insert own parts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can insert own parts" ON public.parts FOR INSERT TO authenticated WITH CHECK ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: shops Owners can insert own shop; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can insert own shop" ON public.shops FOR INSERT TO authenticated WITH CHECK (((auth.uid() = owner_id) AND public.current_user_is_active()));


--
-- Name: parts Owners can update own parts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can update own parts" ON public.parts FOR UPDATE TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid()))))) WITH CHECK ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: shops Owners can update own shop; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can update own shop" ON public.shops FOR UPDATE TO authenticated USING (((auth.uid() = owner_id) AND public.current_user_is_active())) WITH CHECK (((auth.uid() = owner_id) AND public.current_user_is_active()));


--
-- Name: parts Owners can view own parts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can view own parts" ON public.parts FOR SELECT TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: shops Owners can view own shop; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners can view own shop" ON public.shops FOR SELECT TO authenticated USING (((auth.uid() = owner_id) AND public.current_user_is_active()));


--
-- Name: featured_listings Owners insert own featured; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners insert own featured" ON public.featured_listings FOR INSERT TO authenticated WITH CHECK ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid()))) AND (EXISTS ( SELECT 1
   FROM public.parts p
  WHERE ((p.id = featured_listings.part_id) AND (p.shop_id = featured_listings.shop_id))))));


--
-- Name: featured_listings Owners update own featured; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners update own featured" ON public.featured_listings FOR UPDATE TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid()))))) WITH CHECK ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid()))) AND (EXISTS ( SELECT 1
   FROM public.parts p
  WHERE ((p.id = featured_listings.part_id) AND (p.shop_id = featured_listings.shop_id))))));


--
-- Name: analytics_events Owners view own analytics; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners view own analytics" ON public.analytics_events FOR SELECT TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: featured_listings Owners view own featured; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners view own featured" ON public.featured_listings FOR SELECT TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: subscriptions Owners view own subscription; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Owners view own subscription" ON public.subscriptions FOR SELECT TO authenticated USING ((public.current_user_is_active() AND (shop_id IN ( SELECT s.id
   FROM public.shops s
  WHERE (s.owner_id = auth.uid())))));


--
-- Name: favorites Users can add favorites; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can add favorites" ON public.favorites FOR INSERT TO authenticated WITH CHECK (((auth.uid() = user_id) AND public.current_user_is_active()));


--
-- Name: profiles Users can insert own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = id));


--
-- Name: favorites Users can remove favorites; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can remove favorites" ON public.favorites FOR DELETE TO authenticated USING (((auth.uid() = user_id) AND public.current_user_is_active()));


--
-- Name: profiles Users can update own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (((auth.uid() = id) AND public.current_user_is_active())) WITH CHECK (((auth.uid() = id) AND (is_active = true)));


--
-- Name: favorites Users can view own favorites; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own favorites" ON public.favorites FOR SELECT TO authenticated USING (((auth.uid() = user_id) AND public.current_user_is_active()));


--
-- Name: profiles Users can view own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: notifications Users delete own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users delete own notifications" ON public.notifications FOR DELETE TO authenticated USING (((auth.uid() = user_id) AND public.current_user_is_active()));


--
-- Name: notifications Users update own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (((auth.uid() = user_id) AND public.current_user_is_active())) WITH CHECK (((auth.uid() = user_id) AND public.current_user_is_active()));


--
-- Name: notifications Users view own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT TO authenticated USING (((auth.uid() = user_id) AND public.current_user_is_active()));


--
-- Name: analytics_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

--
-- Name: favorites; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

--
-- Name: featured_listings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.featured_listings ENABLE ROW LEVEL SECURITY;

--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: parts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: shops; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

--
-- Name: subscriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

--
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated, service_role;

-- Name: FUNCTION check_part_limit(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.check_part_limit() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.check_part_limit() FROM PUBLIC;
GRANT ALL ON FUNCTION public.check_part_limit() TO service_role;


--
-- Name: FUNCTION current_user_is_active(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.current_user_is_active() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.current_user_is_active() FROM PUBLIC;
GRANT ALL ON FUNCTION public.current_user_is_active() TO authenticated;
GRANT ALL ON FUNCTION public.current_user_is_active() TO service_role;


--
-- Name: FUNCTION deactivate_my_account(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.deactivate_my_account() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.deactivate_my_account() FROM PUBLIC;
GRANT ALL ON FUNCTION public.deactivate_my_account() TO authenticated;
GRANT ALL ON FUNCTION public.deactivate_my_account() TO service_role;


--
-- Name: FUNCTION enforce_featured_listing_part_shop(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.enforce_featured_listing_part_shop() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.enforce_featured_listing_part_shop() FROM PUBLIC;
GRANT ALL ON FUNCTION public.enforce_featured_listing_part_shop() TO service_role;


--
-- Name: FUNCTION ensure_shop_subscription(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ensure_shop_subscription() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.ensure_shop_subscription() FROM PUBLIC;
GRANT ALL ON FUNCTION public.ensure_shop_subscription() TO service_role;


--
-- Name: FUNCTION finalize_google_signup_role(p_role text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.finalize_google_signup_role(p_role text) FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.finalize_google_signup_role(p_role text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.finalize_google_signup_role(p_role text) TO service_role;
GRANT ALL ON FUNCTION public.finalize_google_signup_role(p_role text) TO authenticated;


--
-- Name: FUNCTION get_shop_analytics(p_shop_id uuid, p_period text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_shop_analytics(p_shop_id uuid, p_period text) FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_shop_analytics(p_shop_id uuid, p_period text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_shop_analytics(p_shop_id uuid, p_period text) TO authenticated;
GRANT ALL ON FUNCTION public.get_shop_analytics(p_shop_id uuid, p_period text) TO service_role;


--
-- Name: FUNCTION handle_new_user(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
GRANT ALL ON FUNCTION public.handle_new_user() TO service_role;


--
-- Name: FUNCTION notify_low_stock(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.notify_low_stock() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.notify_low_stock() FROM PUBLIC;
GRANT ALL ON FUNCTION public.notify_low_stock() TO service_role;


--
-- Name: FUNCTION notify_new_stock(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.notify_new_stock() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.notify_new_stock() FROM PUBLIC;
GRANT ALL ON FUNCTION public.notify_new_stock() TO service_role;


--
-- Name: FUNCTION parts_availability_from_qty(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.parts_availability_from_qty() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.parts_availability_from_qty() FROM PUBLIC;
GRANT ALL ON FUNCTION public.parts_availability_from_qty() TO service_role;


--
-- Name: FUNCTION prevent_profile_role_change(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.prevent_profile_role_change() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.prevent_profile_role_change() FROM PUBLIC;
GRANT ALL ON FUNCTION public.prevent_profile_role_change() TO service_role;


--
-- Name: FUNCTION prevent_shop_trusted_change(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.prevent_shop_trusted_change() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.prevent_shop_trusted_change() FROM PUBLIC;
GRANT ALL ON FUNCTION public.prevent_shop_trusted_change() TO service_role;


--
-- Name: FUNCTION reactivate_my_account(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.reactivate_my_account() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.reactivate_my_account() FROM PUBLIC;
GRANT ALL ON FUNCTION public.reactivate_my_account() TO authenticated;
GRANT ALL ON FUNCTION public.reactivate_my_account() TO service_role;


--
-- Name: FUNCTION search_parts_nearby(search_query text, user_lat double precision, user_lng double precision, radius_km double precision, category_filter text, condition_filter text, min_price numeric, max_price numeric, sort_by text, page_number integer, page_size integer); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.search_parts_nearby(search_query text, user_lat double precision, user_lng double precision, radius_km double precision, category_filter text, condition_filter text, min_price numeric, max_price numeric, sort_by text, page_number integer, page_size integer) TO anon;
GRANT ALL ON FUNCTION public.search_parts_nearby(search_query text, user_lat double precision, user_lng double precision, radius_km double precision, category_filter text, condition_filter text, min_price numeric, max_price numeric, sort_by text, page_number integer, page_size integer) TO authenticated;
GRANT ALL ON FUNCTION public.search_parts_nearby(search_query text, user_lat double precision, user_lng double precision, radius_km double precision, category_filter text, condition_filter text, min_price numeric, max_price numeric, sort_by text, page_number integer, page_size integer) TO service_role;


--
-- Name: FUNCTION set_updated_at(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.set_updated_at() TO anon;
GRANT ALL ON FUNCTION public.set_updated_at() TO authenticated;
GRANT ALL ON FUNCTION public.set_updated_at() TO service_role;


--
-- Name: FUNCTION simulate_demo_cancel_subscription(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.simulate_demo_cancel_subscription() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.simulate_demo_cancel_subscription() FROM PUBLIC;
GRANT ALL ON FUNCTION public.simulate_demo_cancel_subscription() TO authenticated;
GRANT ALL ON FUNCTION public.simulate_demo_cancel_subscription() TO service_role;


--
-- Name: FUNCTION simulate_demo_premium_upgrade(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.simulate_demo_premium_upgrade() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.simulate_demo_premium_upgrade() FROM PUBLIC;
GRANT ALL ON FUNCTION public.simulate_demo_premium_upgrade() TO authenticated;
GRANT ALL ON FUNCTION public.simulate_demo_premium_upgrade() TO service_role;


--
-- Name: FUNCTION sync_shop_tier(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.sync_shop_tier() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.sync_shop_tier() FROM PUBLIC;
GRANT ALL ON FUNCTION public.sync_shop_tier() TO service_role;


--
-- Name: FUNCTION update_parts_search_vector(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.update_parts_search_vector() TO anon;
GRANT ALL ON FUNCTION public.update_parts_search_vector() TO authenticated;
GRANT ALL ON FUNCTION public.update_parts_search_vector() TO service_role;


--
-- Name: FUNCTION update_shop_location(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.update_shop_location() TO anon;
GRANT ALL ON FUNCTION public.update_shop_location() TO authenticated;
GRANT ALL ON FUNCTION public.update_shop_location() TO service_role;


--
-- Name: TABLE analytics_events; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.analytics_events TO anon;
GRANT ALL ON TABLE public.analytics_events TO authenticated;
GRANT ALL ON TABLE public.analytics_events TO service_role;


--
-- Name: TABLE favorites; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.favorites TO anon;
GRANT ALL ON TABLE public.favorites TO authenticated;
GRANT ALL ON TABLE public.favorites TO service_role;


--
-- Name: TABLE featured_listings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.featured_listings TO anon;
GRANT ALL ON TABLE public.featured_listings TO authenticated;
GRANT ALL ON TABLE public.featured_listings TO service_role;


--
-- Name: TABLE notifications; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.notifications TO anon;
GRANT ALL ON TABLE public.notifications TO authenticated;
GRANT ALL ON TABLE public.notifications TO service_role;


--
-- Name: TABLE parts; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.parts TO anon;
GRANT ALL ON TABLE public.parts TO authenticated;
GRANT ALL ON TABLE public.parts TO service_role;


--
-- Name: TABLE profiles; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.profiles TO anon;
GRANT ALL ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;


--
-- Name: TABLE shops; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.shops TO anon;
GRANT ALL ON TABLE public.shops TO authenticated;
GRANT ALL ON TABLE public.shops TO service_role;


--
-- Name: TABLE subscriptions; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.subscriptions TO anon;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.subscriptions TO authenticated;
GRANT ALL ON TABLE public.subscriptions TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--



--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--



--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--



--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--



--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--



--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--



--
-- PostgreSQL database dump complete
--



--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.6 (Debian 18.6-3)


--
-- Name: users on_auth_user_created; Type: TRIGGER; Schema: auth; Owner: -
--

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


--
-- Name: objects Auth delete own part photos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Auth delete own part photos" ON storage.objects FOR DELETE TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'part-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Auth delete own shop logos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Auth delete own shop logos" ON storage.objects FOR DELETE TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'shop-logos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Auth update own part photos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Auth update own part photos" ON storage.objects FOR UPDATE TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'part-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text))) WITH CHECK ((public.current_user_is_active() AND (bucket_id = 'part-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Auth update own shop logos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Auth update own shop logos" ON storage.objects FOR UPDATE TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'shop-logos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text))) WITH CHECK ((public.current_user_is_active() AND (bucket_id = 'shop-logos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Auth upload part photos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Auth upload part photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((public.current_user_is_active() AND (bucket_id = 'part-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Auth upload shop logos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Auth upload shop logos" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((public.current_user_is_active() AND (bucket_id = 'shop-logos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Public read part photos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Public read part photos" ON storage.objects FOR SELECT USING ((bucket_id = 'part-photos'::text));


--
-- Name: objects Public read shop logos; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Public read shop logos" ON storage.objects FOR SELECT USING ((bucket_id = 'shop-logos'::text));


--
-- Name: objects Users can delete own profile avatars; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can delete own profile avatars" ON storage.objects FOR DELETE TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'profile-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Users can update own profile avatars; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can update own profile avatars" ON storage.objects FOR UPDATE TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'profile-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text))) WITH CHECK ((public.current_user_is_active() AND (bucket_id = 'profile-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Users can upload own profile avatars; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can upload own profile avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((public.current_user_is_active() AND (bucket_id = 'profile-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects Users can view own profile avatars; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can view own profile avatars" ON storage.objects FOR SELECT TO authenticated USING ((public.current_user_is_active() AND (bucket_id = 'profile-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- PostgreSQL database dump complete
--
