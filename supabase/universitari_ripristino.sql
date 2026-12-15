-- =====================================================================
-- Ripristino di universitari.sql: riporta il database com'era prima.
-- ATTENZIONE: cancella tipo_studente, corso_laurea e aperto_a con i
-- valori inseriti nel frattempo (es. corsi di laurea degli universitari).
-- =====================================================================

BEGIN;

-- 1. Trigger di registrazione: versione precedente (letta da Development il 15/12/2026)
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email, school, dob)
  VALUES (
    new.id,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    new.email,
    new.raw_user_meta_data ->> 'school',
    new.raw_user_meta_data ->> 'dob'
  )
  ON CONFLICT (id) DO UPDATE SET
    first_name = COALESCE(EXCLUDED.first_name, profiles.first_name),
    last_name  = COALESCE(EXCLUDED.last_name,  profiles.last_name),
    school     = COALESCE(EXCLUDED.school,     profiles.school),
    dob        = COALESCE(EXCLUDED.dob,        profiles.dob);
  RETURN new;
END;
$function$;

-- 2. Permessi e colonne
REVOKE UPDATE (tipo_studente, corso_laurea) ON public.profiles FROM authenticated;
ALTER TABLE public.profiles DROP COLUMN tipo_studente, DROP COLUMN corso_laurea;
ALTER TABLE public.events   DROP COLUMN aperto_a;

COMMIT;
