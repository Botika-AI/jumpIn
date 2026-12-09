-- ============================================================
-- RIPRISTINO di fase2_voce5bis_scadenza_entro_inizio.sql
-- ============================================================
-- Rimette iscrizioni_insert_own com'era dopo la voce 5 (19/11/2026):
-- con una scadenza dopo l'inizio dell'evento vale la scadenza.
-- ============================================================

BEGIN;

DROP POLICY "iscrizioni_insert_own" ON public.iscrizioni_eventi;

CREATE POLICY "iscrizioni_insert_own" ON public.iscrizioni_eventi
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND stato = 'in_attesa'
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = iscrizioni_eventi.event_id
        AND (now() AT TIME ZONE 'Europe/Rome')::date
            < COALESCE(e.scadenza_candidature, e.event_date)
    )
  );

COMMIT;
