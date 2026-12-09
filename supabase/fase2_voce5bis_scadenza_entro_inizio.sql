-- ============================================================
-- Fase 2 / voce 5-bis — La scadenza non può superare l'inizio (Q10)
-- ============================================================
-- Development E Production. Date in ORA ITALIANA.
--
-- Problema (trovato da /code-review il 09/12/2026): la policy
-- iscrizioni_insert_own della voce 5 usa COALESCE(scadenza_candidature,
-- event_date). Se l'admin imposta per errore una scadenza DOPO l'inizio
-- dell'evento (il modulo non lo impedisce), lo studente può iscriversi a
-- evento iniziato o concluso.
--
-- Decisione dell'utente (09/12/2026): le Iscrizioni chiudono al più tardi
-- il giorno prima dell'inizio, qualunque sia la scadenza.
--   - con scadenza prima dell'inizio: fino al giorno PRIMA della scadenza (invariato);
--   - con scadenza dall'inizio in poi, o senza scadenza: fino al giorno
--     PRIMA di event_date.
--
-- Cambia SOLO iscrizioni_insert_own; iscrizioni_delete_own (voce 6) e la
-- policy dell'admin non sono toccate.
--
-- Policy prima della modifica (voce 5, 19/11/2026):
--   WITH CHECK (user_id = auth.uid() AND stato = 'in_attesa' AND EXISTS (
--     SELECT 1 FROM events e WHERE e.id = iscrizioni_eventi.event_id
--       AND (now() AT TIME ZONE 'Europe/Rome')::date
--           < COALESCE(e.scadenza_candidature, e.event_date)))
--
-- Ripristino: fase2_voce5bis_scadenza_entro_inizio_ripristino.sql
-- Prova (solo Development): scripts/sicurezza/prova-fase2-voce5-6.mjs
-- ============================================================

-- ------------------------------------------------------------
-- 0. PRIMA (sola lettura): eventi che oggi hanno la scadenza dopo l'inizio.
--    Sono quelli per cui il comportamento cambia. Annotare il risultato.
-- ------------------------------------------------------------
-- SELECT id, name, event_date, event_end, scadenza_candidature, stato
-- FROM public.events
-- WHERE scadenza_candidature > event_date
-- ORDER BY event_date;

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
            < LEAST(COALESCE(e.scadenza_candidature, e.event_date), e.event_date)
    )
  );

COMMIT;


-- ============================================================
-- Verifica (sola lettura): eseguire dopo il COMMIT
-- Atteso: 5 policy; iscrizioni_insert_own con "LEAST" ed "Europe/Rome";
-- iscrizioni_delete_own invariata.
-- ============================================================
-- SELECT policyname, cmd, roles, qual, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'iscrizioni_eventi'
-- ORDER BY policyname;
