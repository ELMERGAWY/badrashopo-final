
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS sizes text[] DEFAULT '{}'::text[],
ADD COLUMN IF NOT EXISTS colors text[] DEFAULT '{}'::text[],
ADD COLUMN IF NOT EXISTS weight text DEFAULT NULL;
