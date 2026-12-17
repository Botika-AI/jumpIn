-- =====================================================================
-- Studenti universitari — modifiche al database
-- Ripristino: universitari_ripristino.sql
-- Eseguire PRIMA su Development, poi (dopo le prove) su Production.
-- Transazionale: o va a buon fine tutto, o non cambia nulla.
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 1. profiles: tipo di studente e corso di laurea
--    Gli studenti già registrati diventano 'superiori' (default).
--    Il nome dell'università va in school, come la scuola superiore.
-- ---------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN tipo_studente text NOT NULL DEFAULT 'superiori'
    CONSTRAINT profiles_tipo_studente_check
    CHECK (tipo_studente IN ('superiori', 'universita')),
  ADD COLUMN corso_laurea text,
  -- Il corso di laurea esiste solo per gli universitari: quando lo studente
  -- passa a 'superiori' l'app deve svuotarlo, altrimenti il DB rifiuta.
  ADD CONSTRAINT profiles_corso_solo_universita
    CHECK (tipo_studente = 'universita' OR corso_laurea IS NULL);

-- Lo studente può modificare tipo e corso dal proprio profilo
-- (si aggiungono ai permessi per colonna di sicurezza_fase1.sql).
GRANT UPDATE (tipo_studente, corso_laurea) ON public.profiles TO authenticated;

-- ---------------------------------------------------------------------
-- 2. events: a chi è aperta l'esperienza
--    Gli eventi esistenti diventano 'tutti' (default).
-- ---------------------------------------------------------------------
ALTER TABLE public.events
  ADD COLUMN aperto_a text NOT NULL DEFAULT 'tutti'
    CONSTRAINT events_aperto_a_check
    CHECK (aperto_a IN ('tutti', 'superiori', 'universita'));

-- ---------------------------------------------------------------------
-- 3. Registrazione: il trigger copia anche tipo_studente e corso_laurea
--    dai metadati inviati da signUp (e dallo script di import).
--    Un valore di tipo diverso da 'universita' vale 'superiori';
--    il corso si salva solo per gli universitari (vincolo sopra).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email, school, dob,
                               tipo_studente, corso_laurea)
  VALUES (
    new.id,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    new.email,
    new.raw_user_meta_data ->> 'school',
    new.raw_user_meta_data ->> 'dob',
    CASE WHEN new.raw_user_meta_data ->> 'tipo_studente' = 'universita'
         THEN 'universita' ELSE 'superiori' END,
    CASE WHEN new.raw_user_meta_data ->> 'tipo_studente' = 'universita'
         THEN NULLIF(btrim(new.raw_user_meta_data ->> 'corso_laurea'), '') END
  )
  ON CONFLICT (id) DO UPDATE SET
    first_name    = COALESCE(EXCLUDED.first_name,   profiles.first_name),
    last_name     = COALESCE(EXCLUDED.last_name,    profiles.last_name),
    school        = COALESCE(EXCLUDED.school,       profiles.school),
    dob           = COALESCE(EXCLUDED.dob,          profiles.dob),
    tipo_studente = EXCLUDED.tipo_studente,
    corso_laurea  = EXCLUDED.corso_laurea;
  RETURN new;
END;
$function$;

COMMIT;

-- ---------------------------------------------------------------------
-- Verifica (sola lettura) — eseguire dopo lo script
-- ---------------------------------------------------------------------
-- SELECT 'profili per tipo' AS cosa, tipo_studente || ' = ' || count(*) AS dettaglio
--   FROM public.profiles GROUP BY tipo_studente
-- UNION ALL
-- SELECT 'eventi per aperto_a', aperto_a || ' = ' || count(*)
--   FROM public.events GROUP BY aperto_a
-- UNION ALL
-- SELECT 'permessi update profiles', string_agg(column_name, ', ' ORDER BY column_name)
--   FROM information_schema.column_privileges
--  WHERE table_schema = 'public' AND table_name = 'profiles'
--    AND grantee = 'authenticated' AND privilege_type = 'UPDATE'
-- UNION ALL
-- SELECT 'trigger copia tipo', (pg_get_functiondef('public.handle_new_user'::regproc) LIKE '%tipo_studente%')::text;
