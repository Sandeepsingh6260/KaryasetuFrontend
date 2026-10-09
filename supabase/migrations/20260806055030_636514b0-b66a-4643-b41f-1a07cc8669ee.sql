CREATE OR REPLACE VIEW public.labour_public_profiles
WITH (security_invoker = false) AS
SELECT
  user_id,
  name,
  category_id,
  experience_years,
  area,
  city,
  service_radius_km,
  about,
  skills,
  daily_rate,
  half_day_rate,
  visit_charge,
  is_online,
  accepts_urgent,
  created_at,
  updated_at
FROM public.labour_profiles
WHERE is_online = true;

REVOKE ALL ON public.labour_public_profiles FROM anon;
GRANT SELECT ON public.labour_public_profiles TO authenticated;
GRANT ALL ON public.labour_public_profiles TO service_role;