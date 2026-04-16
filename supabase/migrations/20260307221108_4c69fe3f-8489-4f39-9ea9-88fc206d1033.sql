
-- Clinics table
CREATE TABLE public.clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'doctor',
  specialty text,
  address text,
  phone text,
  description text,
  logo_url text,
  slot_duration_minutes int NOT NULL DEFAULT 15,
  max_patients_per_day int DEFAULT 50,
  zone text DEFAULT 'badrashin',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Appointments table
CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  patient_name text NOT NULL,
  patient_phone text,
  patient_email text,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  queue_number int NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'booked',
  tracking_token uuid NOT NULL DEFAULT gen_random_uuid(),
  checked_in_at timestamptz,
  completed_at timestamptz,
  notes text,
  booked_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS for clinics
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active clinics" ON public.clinics
  FOR SELECT USING (status = 'active');

CREATE POLICY "Users can insert own clinics" ON public.clinics
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clinics" ON public.clinics
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clinics" ON public.clinics
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all clinics" ON public.clinics
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS for appointments
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view appointments by token" ON public.appointments
  FOR SELECT USING (true);

CREATE POLICY "Clinic owners can manage appointments" ON public.appointments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.clinics WHERE clinics.id = appointments.clinic_id AND clinics.user_id = auth.uid())
  );

CREATE POLICY "Anyone can insert appointments" ON public.appointments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can manage all appointments" ON public.appointments
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Realtime for appointments (queue tracking)
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;
