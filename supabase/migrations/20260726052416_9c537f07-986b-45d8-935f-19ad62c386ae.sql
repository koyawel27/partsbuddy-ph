
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notification_prefs jsonb NOT NULL DEFAULT '{}'::jsonb;

-- notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('low_stock','new_stock','subscription','promotion','system')),
  title text NOT NULL,
  body text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users delete own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own notifications" ON public.notifications FOR DELETE USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

-- analytics_events
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid REFERENCES public.shops(id) ON DELETE CASCADE,
  part_id uuid REFERENCES public.parts(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('shop_view','part_view','search_appearance','direction_click','call_click','viber_click','favorite_added')),
  viewer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners view own analytics" ON public.analytics_events;
DROP POLICY IF EXISTS "Authed can log events" ON public.analytics_events;
CREATE POLICY "Owners view own analytics" ON public.analytics_events FOR SELECT USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
CREATE POLICY "Authed can log events" ON public.analytics_events FOR INSERT WITH CHECK (auth.uid() = viewer_id);
CREATE INDEX IF NOT EXISTS idx_analytics_shop ON public.analytics_events(shop_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_part ON public.analytics_events(part_id, created_at DESC);

-- subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL UNIQUE REFERENCES public.shops(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free','premium')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','expired','past_due')),
  started_at timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners view own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Owners insert own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Owners update own subscription" ON public.subscriptions;
CREATE POLICY "Owners view own subscription" ON public.subscriptions FOR SELECT USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
CREATE POLICY "Owners insert own subscription" ON public.subscriptions FOR INSERT WITH CHECK (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
CREATE POLICY "Owners update own subscription" ON public.subscriptions FOR UPDATE USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
DROP TRIGGER IF EXISTS subscriptions_touch ON public.subscriptions;
CREATE TRIGGER subscriptions_touch BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.ensure_shop_subscription()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.subscriptions(shop_id, tier, status)
  VALUES (NEW.id, COALESCE(NEW.subscription_tier, 'free'), 'active')
  ON CONFLICT (shop_id) DO NOTHING;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS shops_ensure_subscription ON public.shops;
CREATE TRIGGER shops_ensure_subscription AFTER INSERT ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.ensure_shop_subscription();

INSERT INTO public.subscriptions(shop_id, tier, status)
SELECT s.id, s.subscription_tier, 'active' FROM public.shops s
ON CONFLICT (shop_id) DO NOTHING;

-- featured_listings
CREATE TABLE IF NOT EXISTS public.featured_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id uuid NOT NULL REFERENCES public.parts(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.featured_listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.featured_listings TO authenticated;
GRANT ALL ON public.featured_listings TO service_role;
ALTER TABLE public.featured_listings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone view active featured" ON public.featured_listings;
DROP POLICY IF EXISTS "Owners insert own featured" ON public.featured_listings;
DROP POLICY IF EXISTS "Owners update own featured" ON public.featured_listings;
DROP POLICY IF EXISTS "Owners view own featured" ON public.featured_listings;
CREATE POLICY "Anyone view active featured" ON public.featured_listings FOR SELECT
  USING (is_active = true AND ends_at > now());
CREATE POLICY "Owners view own featured" ON public.featured_listings FOR SELECT USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
CREATE POLICY "Owners insert own featured" ON public.featured_listings FOR INSERT WITH CHECK (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
CREATE POLICY "Owners update own featured" ON public.featured_listings FOR UPDATE USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);
CREATE INDEX IF NOT EXISTS idx_featured_active ON public.featured_listings(part_id) WHERE is_active = true;

-- Analytics RPC
CREATE OR REPLACE FUNCTION public.get_shop_analytics(p_shop_id uuid, p_period text DEFAULT '7d')
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  period_start timestamptz;
  prev_start timestamptz;
  result json;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.shops WHERE id = p_shop_id AND owner_id = auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  period_start := CASE p_period
    WHEN '30d' THEN now() - interval '30 days'
    WHEN '90d' THEN now() - interval '90 days'
    ELSE now() - interval '7 days'
  END;
  prev_start := period_start - (now() - period_start);

  SELECT json_build_object(
    'total_views', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='shop_view' AND created_at>=period_start),
    'total_views_prev', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='shop_view' AND created_at>=prev_start AND created_at<period_start),
    'part_views', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='part_view' AND created_at>=period_start),
    'part_views_prev', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='part_view' AND created_at>=prev_start AND created_at<period_start),
    'search_appearances', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='search_appearance' AND created_at>=period_start),
    'search_appearances_prev', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='search_appearance' AND created_at>=prev_start AND created_at<period_start),
    'direction_clicks', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='direction_click' AND created_at>=period_start),
    'call_clicks', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='call_click' AND created_at>=period_start),
    'viber_clicks', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='viber_click' AND created_at>=period_start),
    'favorites_added', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type='favorite_added' AND created_at>=period_start),
    'actions_prev', (SELECT count(*) FROM public.analytics_events WHERE shop_id=p_shop_id AND event_type IN ('direction_click','call_click','viber_click') AND created_at>=prev_start AND created_at<period_start),
    'top_parts', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json) FROM (
        SELECT p.id, p.name, p.photo_urls, count(*)::int AS views
        FROM public.analytics_events ae
        JOIN public.parts p ON ae.part_id = p.id
        WHERE ae.shop_id=p_shop_id AND ae.event_type='part_view' AND ae.created_at>=period_start
        GROUP BY p.id, p.name, p.photo_urls
        ORDER BY views DESC LIMIT 5
      ) t
    ),
    'period_start', period_start,
    'period_end', now()
  ) INTO result;
  RETURN result;
END; $$;

-- Low-stock trigger
CREATE OR REPLACE FUNCTION public.notify_low_stock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
DROP TRIGGER IF EXISTS parts_low_stock_trigger ON public.parts;
CREATE TRIGGER parts_low_stock_trigger
  AFTER UPDATE OF quantity ON public.parts
  FOR EACH ROW EXECUTE FUNCTION public.notify_low_stock();

-- New-stock trigger
CREATE OR REPLACE FUNCTION public.notify_new_stock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  s_name text;
BEGIN
  SELECT name INTO s_name FROM public.shops WHERE id = NEW.shop_id;
  INSERT INTO public.notifications (user_id, type, title, body, metadata)
  SELECT f.user_id, 'new_stock',
    'New part available',
    s_name || ' just listed: ' || NEW.name,
    jsonb_build_object('part_id', NEW.id, 'shop_id', NEW.shop_id, 'part_name', NEW.name)
  FROM public.favorites f
  WHERE f.shop_id = NEW.shop_id;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS parts_new_stock_trigger ON public.parts;
CREATE TRIGGER parts_new_stock_trigger
  AFTER INSERT ON public.parts
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_stock();

-- Free-tier limit
CREATE OR REPLACE FUNCTION public.check_part_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
DROP TRIGGER IF EXISTS enforce_part_limit ON public.parts;
CREATE TRIGGER enforce_part_limit
  BEFORE INSERT ON public.parts
  FOR EACH ROW EXECUTE FUNCTION public.check_part_limit();

-- Sync shop tier from subscription
CREATE OR REPLACE FUNCTION public.sync_shop_tier()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.shops SET subscription_tier = NEW.tier WHERE id = NEW.shop_id;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS subscriptions_sync_shop_tier ON public.subscriptions;
CREATE TRIGGER subscriptions_sync_shop_tier
  AFTER INSERT OR UPDATE OF tier ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.sync_shop_tier();

-- Drop and recreate search RPC with featured/premium priority
DROP FUNCTION IF EXISTS public.search_parts_nearby(text,double precision,double precision,double precision,text,text,numeric,numeric,text,integer,integer);
CREATE OR REPLACE FUNCTION public.search_parts_nearby(
  search_query text DEFAULT NULL,
  user_lat double precision DEFAULT NULL,
  user_lng double precision DEFAULT NULL,
  radius_km double precision DEFAULT 25,
  category_filter text DEFAULT NULL,
  condition_filter text DEFAULT NULL,
  min_price numeric DEFAULT NULL,
  max_price numeric DEFAULT NULL,
  sort_by text DEFAULT 'nearest',
  page_number integer DEFAULT 1,
  page_size integer DEFAULT 20
)
RETURNS TABLE(
  part_id uuid, part_name text, part_description text, part_category text,
  part_price numeric, part_quantity integer, part_condition text, part_brand text,
  part_photo_urls text[], part_compatible_models text[], part_created_at timestamptz,
  shop_id uuid, shop_name text, shop_address text, shop_phone text, shop_viber_number text,
  shop_latitude double precision, shop_longitude double precision, shop_logo_url text,
  shop_is_verified boolean, distance_km double precision,
  is_featured boolean, shop_tier text
)
LANGUAGE plpgsql STABLE SET search_path TO 'public','extensions' AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id, p.name, p.description, p.category, p.price, p.quantity, p.condition,
    p.brand, p.photo_urls, p.compatible_models, p.created_at,
    s.id, s.name, s.address, s.phone, s.viber_number, s.latitude, s.longitude,
    s.logo_url, s.is_verified,
    CASE WHEN user_lat IS NOT NULL AND user_lng IS NOT NULL AND s.location IS NOT NULL THEN
      round((extensions.ST_Distance(s.location, extensions.ST_SetSRID(extensions.ST_MakePoint(user_lng, user_lat), 4326)::extensions.geography) / 1000)::numeric, 1)::double precision
    ELSE NULL END,
    EXISTS (SELECT 1 FROM public.featured_listings fl WHERE fl.part_id = p.id AND fl.is_active = true AND fl.ends_at > now()),
    COALESCE(s.subscription_tier, 'free')
  FROM public.parts p
  JOIN public.shops s ON p.shop_id = s.id
  WHERE p.is_available = true
    AND s.is_active = true
    AND (search_query IS NULL OR search_query = '' OR p.search_vector @@ plainto_tsquery('english', search_query))
    AND (category_filter IS NULL OR p.category = category_filter)
    AND (condition_filter IS NULL OR p.condition = condition_filter)
    AND (min_price IS NULL OR p.price >= min_price)
    AND (max_price IS NULL OR p.price <= max_price)
    AND (
      user_lat IS NULL OR user_lng IS NULL OR s.location IS NULL OR
      extensions.ST_DWithin(s.location, extensions.ST_SetSRID(extensions.ST_MakePoint(user_lng, user_lat), 4326)::extensions.geography, radius_km * 1000)
    )
  ORDER BY
    EXISTS (SELECT 1 FROM public.featured_listings fl WHERE fl.part_id = p.id AND fl.is_active = true AND fl.ends_at > now()) DESC,
    CASE WHEN s.subscription_tier = 'premium' THEN 0 ELSE 1 END ASC,
    CASE WHEN sort_by = 'price_asc' THEN p.price END ASC,
    CASE WHEN sort_by = 'price_desc' THEN p.price END DESC,
    CASE WHEN sort_by = 'newest' THEN p.created_at END DESC,
    CASE WHEN sort_by = 'nearest' AND user_lat IS NOT NULL AND user_lng IS NOT NULL AND s.location IS NOT NULL THEN
      extensions.ST_Distance(s.location, extensions.ST_SetSRID(extensions.ST_MakePoint(user_lng, user_lat), 4326)::extensions.geography)
    END ASC NULLS LAST,
    p.created_at DESC
  LIMIT page_size
  OFFSET (page_number - 1) * page_size;
END; $$;
