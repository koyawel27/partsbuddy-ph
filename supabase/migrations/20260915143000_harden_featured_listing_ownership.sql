-- Enforce that featured listings can only reference a part belonging
-- to the same shop, at both the integrity-trigger and RLS-policy layers.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.featured_listings fl
    JOIN public.parts p ON p.id = fl.part_id
    WHERE p.shop_id IS DISTINCT FROM fl.shop_id
  ) THEN
    RAISE EXCEPTION
      'Cannot install featured-listing ownership guard while mismatched rows exist';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_featured_listing_part_shop()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

REVOKE ALL ON FUNCTION public.enforce_featured_listing_part_shop()
  FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS featured_listing_part_shop_guard
  ON public.featured_listings;

CREATE TRIGGER featured_listing_part_shop_guard
BEFORE INSERT OR UPDATE OF part_id, shop_id
ON public.featured_listings
FOR EACH ROW
EXECUTE FUNCTION public.enforce_featured_listing_part_shop();

DROP POLICY IF EXISTS "Owners insert own featured"
  ON public.featured_listings;

CREATE POLICY "Owners insert own featured"
ON public.featured_listings
FOR INSERT
TO authenticated
WITH CHECK (
  featured_listings.shop_id IN (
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

DROP POLICY IF EXISTS "Owners update own featured"
  ON public.featured_listings;

CREATE POLICY "Owners update own featured"
ON public.featured_listings
FOR UPDATE
TO authenticated
USING (
  featured_listings.shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
)
WITH CHECK (
  featured_listings.shop_id IN (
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
