CREATE OR REPLACE FUNCTION public.search_parts_nearby(search_query text DEFAULT NULL::text, user_lat double precision DEFAULT NULL::double precision, user_lng double precision DEFAULT NULL::double precision, radius_km double precision DEFAULT 25, category_filter text DEFAULT NULL::text, condition_filter text DEFAULT NULL::text, min_price numeric DEFAULT NULL::numeric, max_price numeric DEFAULT NULL::numeric, sort_by text DEFAULT 'nearest'::text, page_number integer DEFAULT 1, page_size integer DEFAULT 20)
 RETURNS TABLE(part_id uuid, part_name text, part_description text, part_category text, part_price numeric, part_quantity integer, part_condition text, part_brand text, part_photo_urls text[], part_compatible_models text[], part_created_at timestamp with time zone, shop_id uuid, shop_name text, shop_address text, shop_phone text, shop_viber_number text, shop_latitude double precision, shop_longitude double precision, shop_logo_url text, shop_is_verified boolean, distance_km double precision, is_featured boolean, shop_tier text)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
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
    AND p.quantity > 0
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
END; $function$;