
-- Add email and national_id to profiles for admin visibility
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS national_id text;

-- Add home_visits_enabled to clinics
ALTER TABLE public.clinics ADD COLUMN IF NOT EXISTS home_visits_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.clinics ADD COLUMN IF NOT EXISTS home_visit_price integer DEFAULT 0;

-- Update handle_new_user to store email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, account_type, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), COALESCE(NEW.raw_user_meta_data->>'account_type', 'customer'), NEW.email);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  INSERT INTO public.wallets (user_id)
  VALUES (NEW.id);

  IF NEW.raw_user_meta_data->>'account_type' = 'merchant' THEN
    INSERT INTO public.merchant_profiles (user_id) VALUES (NEW.id);
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'merchant')
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSIF NEW.raw_user_meta_data->>'account_type' = 'courier' THEN
    INSERT INTO public.courier_profiles (user_id) VALUES (NEW.id);
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'courier')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
