-- Improve Rider search with ranked, search-as-you-type matching.
--
-- Behavior:
--   Minimum non-empty query: 2 characters
--   Exact/name matches rank highest
--   Name prefixes and contained part/model codes rank highly
--   Brand and compatible-model matches follow
--   Description/full-text matches rank lowest
--
-- Examples:
--   br       -> Front Brake Pad Set
--   bra      -> Front Brake Pad Set
--   h4       -> H4 LED Headlight Bulb
--   428      -> 428H Drive Chain
--   160      -> PCX160-compatible/name matches
--   hon      -> Honda-compatible parts
--   click 12 -> Honda Click 125i-compatible parts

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
  distance_km double precision,
  is_featured boolean,
  shop_tier text
)
LANGUAGE plpgsql
STABLE
SET search_path TO 'public', 'extensions'
AS $function$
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

    -- Relevance comes first for an active text search.
    CASE
      WHEN normalized_query = '' THEN 0

      -- Exact part name
      WHEN lower(p.name) = normalized_query
        THEN 1000

      -- Word-prefix match in part name
      WHEN prefix_query IS NOT NULL
        AND to_tsvector('english', p.name) @@ prefix_query
        THEN 900

      -- Contained name/code match:
      -- e.g. "160" inside "PCX160"
      WHEN lower(p.name)
        LIKE '%' || normalized_query || '%'
        THEN 800

      -- Brand exact
      WHEN lower(coalesce(p.brand, '')) = normalized_query
        THEN 750

      -- Brand prefix
      WHEN prefix_query IS NOT NULL
        AND to_tsvector(
          'english',
          coalesce(p.brand, '')
        ) @@ prefix_query
        THEN 700

      -- Brand contains
      WHEN lower(coalesce(p.brand, ''))
        LIKE '%' || normalized_query || '%'
        THEN 650

      -- Compatible model exact
      WHEN EXISTS (
        SELECT 1
        FROM unnest(
          coalesce(p.compatible_models, ARRAY[]::text[])
        ) AS model
        WHERE lower(model) = normalized_query
      )
        THEN 600

      -- Compatible model prefix
      WHEN prefix_query IS NOT NULL
        AND EXISTS (
          SELECT 1
          FROM unnest(
            coalesce(p.compatible_models, ARRAY[]::text[])
          ) AS model
          WHERE to_tsvector('english', model) @@ prefix_query
        )
        THEN 550

      -- Compatible model contains/code match
      WHEN EXISTS (
        SELECT 1
        FROM unnest(
          coalesce(p.compatible_models, ARRAY[]::text[])
        ) AS model
        WHERE lower(model)
          LIKE '%' || normalized_query || '%'
      )
        THEN 500

      -- Description / other full-text content
      WHEN prefix_query IS NOT NULL
        AND p.search_vector @@ prefix_query
        THEN 400

      ELSE 0
    END DESC,

    -- Existing commercial placement remains a secondary tie-breaker.
    EXISTS (
      SELECT 1
      FROM public.featured_listings fl
      WHERE fl.part_id = p.id
        AND fl.is_active = true
        AND fl.ends_at > now()
    ) DESC,

    CASE
      WHEN s.subscription_tier = 'premium'
        THEN 0
      ELSE 1
    END ASC,

    CASE
      WHEN sort_by = 'price_asc'
        THEN p.price
    END ASC,

    CASE
      WHEN sort_by = 'price_desc'
        THEN p.price
    END DESC,

    CASE
      WHEN sort_by = 'newest'
        THEN p.created_at
    END DESC,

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
$function$;

GRANT EXECUTE ON FUNCTION public.search_parts_nearby(
  text,
  double precision,
  double precision,
  double precision,
  text,
  text,
  numeric,
  numeric,
  text,
  integer,
  integer
) TO anon, authenticated;