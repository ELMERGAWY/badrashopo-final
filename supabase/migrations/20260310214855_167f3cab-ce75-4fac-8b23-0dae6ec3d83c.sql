
-- Add working hours to clinics
ALTER TABLE public.clinics ADD COLUMN IF NOT EXISTS working_hours jsonb DEFAULT '[{"day":"saturday","start":"09:00","end":"17:00","enabled":true},{"day":"sunday","start":"09:00","end":"17:00","enabled":true},{"day":"monday","start":"09:00","end":"17:00","enabled":true},{"day":"tuesday","start":"09:00","end":"17:00","enabled":true},{"day":"wednesday","start":"09:00","end":"17:00","enabled":true},{"day":"thursday","start":"09:00","end":"14:00","enabled":true},{"day":"friday","start":"00:00","end":"00:00","enabled":false}]'::jsonb;

-- School buses table
CREATE TABLE public.school_buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  bus_name text NOT NULL,
  route_description text,
  school_name text,
  total_seats integer NOT NULL DEFAULT 30,
  price_per_seat integer NOT NULL DEFAULT 0,
  phone text,
  image_url text,
  zone text DEFAULT 'badrashin',
  status text NOT NULL DEFAULT 'pending',
  monthly_fee_paid boolean NOT NULL DEFAULT false,
  monthly_fee_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.school_buses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active buses" ON public.school_buses FOR SELECT USING (status = 'active');
CREATE POLICY "Users can insert own buses" ON public.school_buses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own buses" ON public.school_buses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own buses" ON public.school_buses FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all buses" ON public.school_buses FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Bus bookings table
CREATE TABLE public.bus_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid NOT NULL REFERENCES public.school_buses(id) ON DELETE CASCADE,
  parent_user_id uuid NOT NULL,
  student_name text NOT NULL,
  seat_number integer,
  parent_phone text,
  status text NOT NULL DEFAULT 'pending',
  confirmed_by_driver boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bus_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own bookings" ON public.bus_bookings FOR SELECT USING (auth.uid() = parent_user_id);
CREATE POLICY "Parents can insert bookings" ON public.bus_bookings FOR INSERT WITH CHECK (auth.uid() = parent_user_id);
CREATE POLICY "Bus owners can view their bookings" ON public.bus_bookings FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.school_buses WHERE id = bus_bookings.bus_id AND user_id = auth.uid())
);
CREATE POLICY "Bus owners can update their bookings" ON public.bus_bookings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.school_buses WHERE id = bus_bookings.bus_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can manage all bookings" ON public.bus_bookings FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Enable realtime for appointments
ALTER PUBLICATION supabase_realtime ADD TABLE public.school_buses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bus_bookings;
