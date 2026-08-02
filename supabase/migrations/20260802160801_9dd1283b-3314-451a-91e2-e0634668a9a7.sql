ALTER TABLE public.shops
  ADD CONSTRAINT shops_coords_paired CHECK (
    (latitude IS NULL AND longitude IS NULL) OR (latitude IS NOT NULL AND longitude IS NOT NULL)
  ),
  ADD CONSTRAINT shops_lat_range CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90)),
  ADD CONSTRAINT shops_lng_range CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180));