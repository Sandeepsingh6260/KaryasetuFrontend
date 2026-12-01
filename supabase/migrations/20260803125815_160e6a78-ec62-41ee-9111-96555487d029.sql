CREATE TABLE public.labour_profiles (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  category_id TEXT NOT NULL DEFAULT 'electrician',
  experience_years INTEGER NOT NULL DEFAULT 0,
  area TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  service_radius_km INTEGER NOT NULL DEFAULT 10,
  about TEXT NOT NULL DEFAULT '',
  skills TEXT[] NOT NULL DEFAULT '{}',
  daily_rate INTEGER NOT NULL DEFAULT 600,
  half_day_rate INTEGER NOT NULL DEFAULT 350,
  visit_charge INTEGER NOT NULL DEFAULT 100,
  is_online BOOLEAN NOT NULL DEFAULT true,
  accepts_urgent BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.labour_profiles TO authenticated;
GRANT ALL ON public.labour_profiles TO service_role;
ALTER TABLE public.labour_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Workers manage their own profile" ON public.labour_profiles
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.labour_kyc_docs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  doc_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  file_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, doc_type)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.labour_kyc_docs TO authenticated;
GRANT ALL ON public.labour_kyc_docs TO service_role;
ALTER TABLE public.labour_kyc_docs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Workers manage their own kyc docs" ON public.labour_kyc_docs
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_labour_profiles_updated_at BEFORE UPDATE ON public.labour_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_labour_kyc_docs_updated_at BEFORE UPDATE ON public.labour_kyc_docs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();