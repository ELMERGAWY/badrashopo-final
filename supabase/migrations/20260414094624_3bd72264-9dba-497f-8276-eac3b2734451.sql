
-- Add approval_status to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'pending';

-- Add images array to products for multi-image support
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}'::text[];

-- Add store_front_url to merchant_profiles
ALTER TABLE public.merchant_profiles ADD COLUMN IF NOT EXISTS id_front_url text;
ALTER TABLE public.merchant_profiles ADD COLUMN IF NOT EXISTS store_front_url text;

-- Add license_url to clinics for practice license
ALTER TABLE public.clinics ADD COLUMN IF NOT EXISTS license_url text;

-- Update products view policy: only show approved products to public
DROP POLICY IF EXISTS "Anyone can view available products" ON public.products;
CREATE POLICY "Anyone can view approved products"
  ON public.products FOR SELECT
  USING (approval_status = 'approved' AND is_available = true);

-- Merchants can view ALL their own products (any approval status)
CREATE POLICY "Merchants can view own products"
  ON public.products FOR SELECT
  USING (auth.uid() = merchant_id);
