
-- Add 'craftsman' to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'craftsman';

-- Craftsman profiles
CREATE TABLE public.craftsman_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  bio text,
  craft_type text NOT NULL DEFAULT 'general',
  residence_area text,
  status text NOT NULL DEFAULT 'pending',
  portfolio_images text[] DEFAULT '{}'::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.craftsman_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own craftsman profile" ON public.craftsman_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own craftsman profile" ON public.craftsman_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own craftsman profile" ON public.craftsman_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all craftsman profiles" ON public.craftsman_profiles FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Anyone can view approved craftsman profiles" ON public.craftsman_profiles FOR SELECT USING (status = 'approved');

CREATE TRIGGER update_craftsman_profiles_updated_at BEFORE UPDATE ON public.craftsman_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Craftsman services (pricing)
CREATE TABLE public.craftsman_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craftsman_id uuid NOT NULL REFERENCES public.craftsman_profiles(id) ON DELETE CASCADE,
  service_name text NOT NULL,
  pricing_unit text NOT NULL DEFAULT 'daily',
  price_per_unit integer NOT NULL DEFAULT 0,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.craftsman_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Craftsmen can manage own services" ON public.craftsman_services FOR ALL USING (
  EXISTS (SELECT 1 FROM public.craftsman_profiles WHERE id = craftsman_services.craftsman_id AND user_id = auth.uid())
);
CREATE POLICY "Anyone can view active services" ON public.craftsman_services FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage all services" ON public.craftsman_services FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_craftsman_services_updated_at BEFORE UPDATE ON public.craftsman_services FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Craftsman orders
CREATE TABLE public.craftsman_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craftsman_id uuid NOT NULL REFERENCES public.craftsman_profiles(id),
  customer_id uuid NOT NULL,
  service_id uuid REFERENCES public.craftsman_services(id),
  status text NOT NULL DEFAULT 'pending',
  description text,
  total_price integer NOT NULL DEFAULT 0,
  commission integer NOT NULL DEFAULT 20,
  customer_refund integer NOT NULL DEFAULT 0,
  order_number text NOT NULL DEFAULT ('CRF-' || floor(random() * 900000 + 100000)::text),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.craftsman_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Craftsmen can view own orders" ON public.craftsman_orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.craftsman_profiles WHERE id = craftsman_orders.craftsman_id AND user_id = auth.uid())
);
CREATE POLICY "Craftsmen can update own orders" ON public.craftsman_orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.craftsman_profiles WHERE id = craftsman_orders.craftsman_id AND user_id = auth.uid())
);
CREATE POLICY "Customers can view own orders" ON public.craftsman_orders FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Customers can create orders" ON public.craftsman_orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Admins can manage all craftsman orders" ON public.craftsman_orders FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_craftsman_orders_updated_at BEFORE UPDATE ON public.craftsman_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Customer subscriptions to view craftsmen
CREATE TABLE public.craftsman_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount_paid integer NOT NULL DEFAULT 50,
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '3 days'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.craftsman_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions" ON public.craftsman_subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own subscriptions" ON public.craftsman_subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage all subscriptions" ON public.craftsman_subscriptions FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Update handle_new_user to support craftsman
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, account_type, email, national_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'account_type', 'customer'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'national_id', NULL)
  );
  
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  INSERT INTO public.wallets (user_id) VALUES (NEW.id);

  IF NEW.raw_user_meta_data->>'account_type' = 'merchant' THEN
    INSERT INTO public.merchant_profiles (user_id) VALUES (NEW.id);
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'merchant') ON CONFLICT (user_id, role) DO NOTHING;
  ELSIF NEW.raw_user_meta_data->>'account_type' = 'courier' THEN
    INSERT INTO public.courier_profiles (user_id) VALUES (NEW.id);
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'courier') ON CONFLICT (user_id, role) DO NOTHING;
  ELSIF NEW.raw_user_meta_data->>'account_type' = 'craftsman' THEN
    INSERT INTO public.craftsman_profiles (user_id, craft_type) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'craft_type', 'general'));
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'craftsman') ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Create storage bucket for craftsman portfolio images
INSERT INTO storage.buckets (id, name, public) VALUES ('craftsman-portfolio', 'craftsman-portfolio', true);

CREATE POLICY "Anyone can view craftsman portfolio" ON storage.objects FOR SELECT USING (bucket_id = 'craftsman-portfolio');
CREATE POLICY "Users can upload own portfolio" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'craftsman-portfolio' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update own portfolio" ON storage.objects FOR UPDATE USING (bucket_id = 'craftsman-portfolio' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own portfolio" ON storage.objects FOR DELETE USING (bucket_id = 'craftsman-portfolio' AND auth.uid()::text = (storage.foldername(name))[1]);
