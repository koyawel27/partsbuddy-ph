
-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROFILES
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('customer','shop_owner','admin')),
  phone text,
  avatar_url text,
  is_active boolean NOT NULL DEFAULT true,
  low_stock_notifications boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- SHOPS
CREATE TABLE public.shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  address text NOT NULL,
  latitude double precision,
  longitude double precision,
  phone text,
  viber_number text,
  operating_hours jsonb NOT NULL DEFAULT '{}'::jsonb,
  logo_url text,
  is_verified boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  subscription_tier text NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free','premium')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shops TO authenticated;
GRANT SELECT ON public.shops TO anon;
GRANT ALL ON public.shops TO service_role;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active shops" ON public.shops FOR SELECT USING (is_active = true);
CREATE POLICY "Owners can view own shop" ON public.shops FOR SELECT USING (auth.uid() = owner_id);
CREATE POLICY "Owners can insert own shop" ON public.shops FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update own shop" ON public.shops FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete own shop" ON public.shops FOR DELETE USING (auth.uid() = owner_id);
CREATE TRIGGER shops_updated_at BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- PARTS
CREATE TABLE public.parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('engine','electrical','body','suspension','brakes','tires','accessories','consumables','other')),
  price numeric(10,2) NOT NULL CHECK (price > 0 AND price <= 999999.99),
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  low_stock_threshold integer NOT NULL DEFAULT 5,
  condition text NOT NULL DEFAULT 'new' CHECK (condition IN ('new','used','refurbished')),
  compatible_models text[] NOT NULL DEFAULT '{}',
  brand text,
  photo_urls text[] NOT NULL DEFAULT '{}',
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX parts_shop_id_idx ON public.parts(shop_id);
CREATE INDEX parts_created_at_idx ON public.parts(created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.parts TO authenticated;
GRANT SELECT ON public.parts TO anon;
GRANT ALL ON public.parts TO service_role;
ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view available parts" ON public.parts FOR SELECT USING (is_available = true);
CREATE POLICY "Owners can view own parts" ON public.parts FOR SELECT USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));
CREATE POLICY "Owners can insert own parts" ON public.parts FOR INSERT WITH CHECK (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));
CREATE POLICY "Owners can update own parts" ON public.parts FOR UPDATE USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));
CREATE POLICY "Owners can delete own parts" ON public.parts FOR DELETE USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));
CREATE TRIGGER parts_updated_at BEFORE UPDATE ON public.parts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-mark unavailable when quantity hits 0
CREATE OR REPLACE FUNCTION public.parts_availability_from_qty()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.quantity <= 0 THEN NEW.is_available := false; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER parts_availability BEFORE INSERT OR UPDATE OF quantity ON public.parts
FOR EACH ROW EXECUTE FUNCTION public.parts_availability_from_qty();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Storage policies
CREATE POLICY "Public read shop logos" ON storage.objects FOR SELECT USING (bucket_id = 'shop-logos');
CREATE POLICY "Auth upload shop logos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'shop-logos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Auth update own shop logos" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'shop-logos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Auth delete own shop logos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'shop-logos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public read part photos" ON storage.objects FOR SELECT USING (bucket_id = 'part-photos');
CREATE POLICY "Auth upload part photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'part-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Auth update own part photos" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'part-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Auth delete own part photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'part-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
