-- Keep Rider discoverability aligned with stock quantity.
-- is_available is currently a derived stock-state flag:
--   quantity <= 0 -> false
--   quantity > 0  -> true
-- A future manual hide/publish control should use a separate column.

CREATE OR REPLACE FUNCTION public.parts_availability_from_qty()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.is_available := NEW.quantity > 0;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.parts_availability_from_qty()
  FROM PUBLIC, anon, authenticated;

UPDATE public.parts
SET is_available = (quantity > 0)
WHERE is_available IS DISTINCT FROM (quantity > 0);

ALTER TABLE public.parts
  DROP CONSTRAINT IF EXISTS parts_availability_matches_quantity;

ALTER TABLE public.parts
  ADD CONSTRAINT parts_availability_matches_quantity
  CHECK (is_available = (quantity > 0));
