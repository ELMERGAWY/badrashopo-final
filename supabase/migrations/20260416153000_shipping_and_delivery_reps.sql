-- Dynamic shipping rates + delivery rep availability + checkout courier selection

-- 1) Shipping rates for villages (El Badrashin)
CREATE TABLE IF NOT EXISTS public.shipping_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  zone text NOT NULL DEFAULT 'badrashin',
  village text NOT NULL,
  rate integer NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (zone, village)
);

ALTER TABLE public.shipping_rates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active shipping rates" ON public.shipping_rates;
CREATE POLICY "Anyone can view active shipping rates"
  ON public.shipping_rates
  FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage shipping rates" ON public.shipping_rates;
CREATE POLICY "Admins can manage shipping rates"
  ON public.shipping_rates
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_shipping_rates_updated_at'
  ) THEN
    CREATE TRIGGER update_shipping_rates_updated_at
      BEFORE UPDATE ON public.shipping_rates
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Seed core villages (edit rates as needed)
INSERT INTO public.shipping_rates (zone, village, rate)
VALUES
  ('badrashin', 'Saqqara', 20),
  ('badrashin', 'Aziziyah', 18),
  ('badrashin', 'Maraziq', 22),
  ('badrashin', 'Abu Sir', 20),
  ('badrashin', 'Manshiyat Dahshur', 24),
  ('badrashin', 'Dahshur', 24),
  ('badrashin', 'Al Badrashin', 15)
ON CONFLICT (zone, village) DO UPDATE
  SET rate = EXCLUDED.rate, is_active = true;

-- 2) Delivery reps availability toggle (couriers)
ALTER TABLE public.courier_profiles
  ADD COLUMN IF NOT EXISTS is_available boolean NOT NULL DEFAULT true;

-- 3) Orders: store village + requested courier selection
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS delivery_village text,
  ADD COLUMN IF NOT EXISTS requested_courier_id uuid;

CREATE INDEX IF NOT EXISTS idx_orders_requested_courier ON public.orders(requested_courier_id);

-- 4) Safe public view for customers to pick available couriers
CREATE OR REPLACE VIEW public.available_couriers AS
SELECT
  cp.user_id,
  cp.delivery_price,
  cp.vehicle_type,
  cp.is_available,
  p.full_name,
  p.phone,
  p.zone
FROM public.courier_profiles cp
JOIN public.profiles p
  ON p.user_id = cp.user_id
WHERE
  cp.is_available = true
  AND p.account_type = 'courier'
  AND p.approval_status = 'approved';

GRANT SELECT ON public.available_couriers TO anon, authenticated;

-- 5) When merchant marks an order as ready, auto-assign requested courier if still available
CREATE OR REPLACE FUNCTION public.assign_requested_courier_on_ready()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only on status transition to 'ready'
  IF (TG_OP = 'UPDATE')
     AND (NEW.status = 'ready')
     AND (OLD.status IS DISTINCT FROM NEW.status)
     AND (NEW.courier_id IS NULL)
     AND (NEW.requested_courier_id IS NOT NULL) THEN

    -- Assign only if courier is currently available & approved
    IF EXISTS (
      SELECT 1 FROM public.available_couriers ac
      WHERE ac.user_id = NEW.requested_courier_id AND ac.is_available = true
    ) THEN
      NEW.courier_id := NEW.requested_courier_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_assign_requested_courier_on_ready ON public.orders;
CREATE TRIGGER trg_assign_requested_courier_on_ready
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_requested_courier_on_ready();

