-- Respect Rider new-stock notification preferences without changing
-- the existing Shop Owner low-stock preference contract.
CREATE OR REPLACE FUNCTION public.notify_new_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

REVOKE ALL ON FUNCTION public.notify_new_stock() FROM PUBLIC, anon, authenticated;
