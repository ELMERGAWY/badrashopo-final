
-- Reviews/ratings table
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  target_type TEXT NOT NULL DEFAULT 'store',
  target_id UUID NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reviews" ON public.reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own reviews" ON public.reviews FOR DELETE USING (auth.uid() = user_id);

-- Real estate listings table
CREATE TABLE public.real_estate_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'sale',
  price INTEGER NOT NULL DEFAULT 0,
  area INTEGER,
  rooms INTEGER,
  location TEXT,
  description TEXT,
  image_url TEXT,
  zone TEXT DEFAULT 'badrashin',
  is_premium BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.real_estate_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active listings" ON public.real_estate_listings FOR SELECT USING (status = 'active');
CREATE POLICY "Users can insert own listings" ON public.real_estate_listings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own listings" ON public.real_estate_listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own listings" ON public.real_estate_listings FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all listings" ON public.real_estate_listings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Fix: Allow public to view approved merchant profiles (for marketplace browsing)
CREATE POLICY "Anyone can view merchant profiles" ON public.merchant_profiles FOR SELECT USING (true);

-- Fix: Allow anyone to view profiles (for store display names)
CREATE POLICY "Anyone can view basic profiles" ON public.profiles FOR SELECT USING (true);

-- Add realtime for reviews
ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
