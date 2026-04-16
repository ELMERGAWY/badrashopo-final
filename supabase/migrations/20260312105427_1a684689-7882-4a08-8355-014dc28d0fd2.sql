
-- Product offers for upsell/cross-sell/promotions
CREATE TABLE public.product_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'discount',
  discount_percent integer DEFAULT 0,
  discount_amount integer DEFAULT 0,
  product_ids uuid[] NOT NULL DEFAULT '{}',
  related_product_ids uuid[] DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamp with time zone DEFAULT now(),
  ends_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.product_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active offers" ON public.product_offers FOR SELECT USING (is_active = true);
CREATE POLICY "Merchants can manage own offers" ON public.product_offers FOR ALL USING (auth.uid() = merchant_id);
CREATE POLICY "Admins can manage all offers" ON public.product_offers FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Medical records for patients
CREATE TABLE public.medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  patient_name text NOT NULL,
  patient_phone text,
  patient_email text,
  conditions text[] DEFAULT '{}',
  notes text,
  diagnosis text,
  prescription text,
  appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clinic owners can manage records" ON public.medical_records FOR ALL USING (
  EXISTS (SELECT 1 FROM clinics WHERE clinics.id = medical_records.clinic_id AND clinics.user_id = auth.uid())
);
CREATE POLICY "Admins can manage all records" ON public.medical_records FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Audit log for tracking edits
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  action text NOT NULL,
  changes jsonb DEFAULT '{}',
  performed_by uuid NOT NULL,
  performed_by_role text NOT NULL DEFAULT 'merchant',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view related audit logs" ON public.audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM products WHERE products.id = audit_logs.target_id AND products.merchant_id = auth.uid())
  OR EXISTS (SELECT 1 FROM merchant_profiles WHERE merchant_profiles.user_id = auth.uid() AND (merchant_profiles.id = audit_logs.target_id OR merchant_profiles.user_id = audit_logs.target_id))
);
CREATE POLICY "Admins can manage all audit logs" ON public.audit_logs FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Featured ads dashboard
CREATE TABLE public.featured_ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  image_url text,
  link_url text,
  merchant_id uuid,
  position text NOT NULL DEFAULT 'top',
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamp with time zone DEFAULT now(),
  ends_at timestamp with time zone,
  price_paid integer DEFAULT 0,
  created_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.featured_ads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active ads" ON public.featured_ads FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage all ads" ON public.featured_ads FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Admin wallet management policies
CREATE POLICY "Admins can update wallets" ON public.wallets FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert wallet transactions" ON public.wallet_transactions FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));

-- Admin can update all profiles
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE USING (has_role(auth.uid(), 'admin'));
