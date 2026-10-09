DROP VIEW IF EXISTS public.labour_public_profiles;

CREATE OR REPLACE FUNCTION public.browse_labour_profiles()
RETURNS TABLE (
  user_id uuid,
  name text,
  category_id text,
  experience_years integer,
  area text,
  city text,
  service_radius_km integer,
  about text,
  skills text[],
  daily_rate integer,
  half_day_rate integer,
  visit_charge integer,
  is_online boolean,
  accepts_urgent boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.user_id,
    p.name,
    p.category_id,
    p.experience_years,
    p.area,
    p.city,
    p.service_radius_km,
    p.about,
    p.skills,
    p.daily_rate,
    p.half_day_rate,
    p.visit_charge,
    p.is_online,
    p.accepts_urgent
  FROM public.labour_profiles p
  WHERE p.is_online = true
    AND auth.uid() IS NOT NULL;
$$;

REVOKE ALL ON FUNCTION public.browse_labour_profiles() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.browse_labour_profiles() FROM anon;
GRANT EXECUTE ON FUNCTION public.browse_labour_profiles() TO authenticated;