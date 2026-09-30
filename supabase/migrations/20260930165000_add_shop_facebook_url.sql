-- Add an optional Facebook page/contact link for shops.

ALTER TABLE public.shops
ADD COLUMN IF NOT EXISTS facebook_url text;