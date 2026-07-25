
-- PostGIS
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;

-- Shops: geography column + trigger
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS location extensions.geography(Point, 4326);

CREATE OR REPLACE FUNCTION public.update_shop_location()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, extensions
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

DROP TRIGGER IF EXISTS shop_location_trigger ON public.shops;
CREATE TRIGGER shop_location_trigger
  BEFORE INSERT OR UPDATE OF latitude, longitude ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.update_shop_location();

-- Backfill any existing rows
UPDATE public.shops SET latitude = latitude WHERE latitude IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_shops_location ON public.shops USING gist(location);

-- Parts: full-text search
ALTER TABLE public.parts ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION public.update_parts_search_vector()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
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

DROP TRIGGER IF EXISTS parts_search_trigger ON public.parts;
CREATE TRIGGER parts_search_trigger
  BEFORE INSERT OR UPDATE ON public.parts
  FOR EACH ROW EXECUTE FUNCTION public.update_parts_search_vector();

UPDATE public.parts SET name = name;

CREATE INDEX IF NOT EXISTS idx_parts_search ON public.parts USING gin(search_vector);

-- Nearby search RPC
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
RETURNS TABLE (
  part_id uuid,
  part_name text,
  part_description text,
  part_category text,
  part_price numeric,
  part_quantity integer,
  part_condition text,
  part_brand text,
  part_photo_urls text[],
  part_compatible_models text[],
  part_created_at timestamptz,
  shop_id uuid,
  shop_name text,
  shop_address text,
  shop_phone text,
  shop_viber_number text,
  shop_latitude double precision,
  shop_longitude double precision,
  shop_logo_url text,
  shop_is_verified boolean,
  distance_km double precision
)
LANGUAGE plpgsql
STABLE
SET search_path = public, extensions
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id, p.name, p.description, p.category, p.price, p.quantity, p.condition,
    p.brand, p.photo_urls, p.compatible_models, p.created_at,
    s.id, s.name, s.address, s.phone, s.viber_number, s.latitude, s.longitude,
    s.logo_url, s.is_verified,
    CASE WHEN user_lat IS NOT NULL AND user_lng IS NOT NULL AND s.location IS NOT NULL THEN
      round((extensions.ST_Distance(s.location, extensions.ST_SetSRID(extensions.ST_MakePoint(user_lng, user_lat), 4326)::extensions.geography) / 1000)::numeric, 1)::double precision
    ELSE NULL END AS distance_km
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
    CASE WHEN sort_by = 'price_asc' THEN p.price END ASC,
    CASE WHEN sort_by = 'price_desc' THEN p.price END DESC,
    CASE WHEN sort_by = 'newest' THEN p.created_at END DESC,
    CASE WHEN sort_by = 'nearest' AND user_lat IS NOT NULL AND user_lng IS NOT NULL AND s.location IS NOT NULL THEN
      extensions.ST_Distance(s.location, extensions.ST_SetSRID(extensions.ST_MakePoint(user_lng, user_lat), 4326)::extensions.geography)
    END ASC NULLS LAST,
    p.created_at DESC
  LIMIT page_size
  OFFSET (page_number - 1) * page_size;
END;
$$;

GRANT EXECUTE ON FUNCTION public.search_parts_nearby(text,double precision,double precision,double precision,text,text,numeric,numeric,text,integer,integer) TO anon, authenticated;

-- Favorites
CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, shop_id)
);

GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites" ON public.favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can add favorites" ON public.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can remove favorites" ON public.favorites FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON public.favorites(user_id);
