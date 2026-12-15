import { supabase } from './supabase';
import { TipoStudente } from '../types';
import { apertaAlTipo, leggiApertoA, testoRiservata } from './pubblico';

export type StatoIscrizione = 'in_attesa' | 'accettata' | 'rifiutata';

/** Messaggio per l'utente quando il database rifiuta una scrittura su iscrizioni_eventi. */
export function messaggioErroreIscrizione(error: { code?: string } | null): string {
  if (error?.code === '23514') return 'Posti esauriti per questo evento.';
  if (error?.code === '42501') return 'Operazione non consentita.';
  return 'Errore durante il salvataggio. Riprova.';
}

/** Iscrizioni accettate per evento, senza sapere chi sono (RPC posti_accettati). */
export async function caricaPostiAccettati(): Promise<Record<string, number>> {
  const { data, error } = await supabase.rpc('posti_accettati');
  if (error) { console.error('posti_accettati error:', error); return {}; }
  const counts: Record<string, number> = {};
  for (const row of (data ?? []) as { event_id: string; accettate: number }[]) {
    counts[row.event_id] = row.accettate;
  }
  return counts;
}

/**
 * Lo studente chiede di iscriversi (stato "in_attesa").
 * Prima controlla "Aperto a" (solo nell'app, vedi sotto); poi il database rifiuta
 * oltre i Posti (23514) e dopo la scadenza o l'inizio dell'evento (42501).
 */
export async function richiediIscrizione(
  evento: { id: string; aperto_a?: string | null },
  userId: string,
  tipoStudente: TipoStudente,
): Promise<string | null> {
  // "Aperto a" si controlla solo qui, nell'app: nel DB non c'è una regola perché lo
  // studente può cambiare il proprio tipo dal profilo; il controllo vero è l'admin,
  // che approva ogni Iscrizione e vede il tipo dello studente (decisione del 15/12/2026).
  const apertoA = leggiApertoA(evento.aperto_a);
  if (!apertaAlTipo(apertoA, tipoStudente)) return `${testoRiservata(apertoA)}.`;

  const { error } = await supabase.from('iscrizioni_eventi')
    .insert({ event_id: evento.id, user_id: userId, stato: 'in_attesa' });
  if (!error) return null;
  if (error.code === '23514') return 'Posti esauriti per questo evento.';
  if (error.code === '42501') return 'Le iscrizioni a questo evento sono chiuse.';
  if (error.code === '23505') return 'Sei già iscritto a questo evento.';
  return 'Errore durante l\'iscrizione. Riprova.';
}

/**
 * Lo studente annulla la propria Iscrizione. Il database lo permette solo prima
 * dell'inizio dell'evento e non per le iscrizioni rifiutate: in quei casi non
 * dà errore ma non cancella nulla, quindi si controllano le righe cancellate e,
 * se non ce ne sono, si rilegge l'Iscrizione per dare il motivo giusto.
 */
export async function annullaIscrizione(eventId: string, userId: string): Promise<string | null> {
  const { data, error } = await supabase.from('iscrizioni_eventi')
    .delete().eq('event_id', eventId).eq('user_id', userId).select('id');
  if (error) return 'Errore durante l\'annullamento. Riprova.';
  if (data && data.length > 0) return null;

  const { data: rimasta, error: letturaErr } = await supabase.from('iscrizioni_eventi')
    .select('stato').eq('event_id', eventId).eq('user_id', userId).maybeSingle();
  if (letturaErr) return 'Errore durante l\'annullamento. Riprova.';
  if (!rimasta) return null; // già annullata (es. da un'altra scheda): il risultato è quello voluto
  if (rimasta.stato === 'rifiutata') return 'Questa iscrizione è già stata rifiutata o annullata dall\'organizzazione.';
  return 'Non è più possibile annullare: l\'evento è già iniziato.';
}

/**
 * Notifica allo studente il cambio di stato della sua Iscrizione (admin).
 * Il messaggio dipende dallo stato precedente:
 *   da in attesa → accettata / rifiutata: "è stata accettata" / "non è stata accettata"
 *   negli altri casi (ripensamento dell'admin): "è passata da X a Y"
 *   (es. da accettata a rifiutata = rimozione, Q14; da accettata a in attesa = perde il posto)
 */
export async function notificaEsitoIscrizione(
  userId: string,
  stato: StatoIscrizione,
  statoPrecedente: StatoIscrizione,
  nomeEvento: string,
  eventId: string,
): Promise<void> {
  if (stato === statoPrecedente) return;
  const [titolo, corpo] = testoNotifica(stato, statoPrecedente, nomeEvento);
  const { error } = await supabase.from('notifiche').insert({
    user_id: userId, tipo: 'evento', titolo, corpo, riferimento_id: eventId,
  });
  if (error) console.error('Notifica error:', error);
}

/** Titolo e testo della notifica per un cambio di stato (stato !== statoPrecedente). */
function testoNotifica(stato: StatoIscrizione, statoPrecedente: StatoIscrizione, nomeEvento: string): [string, string] {
  const nome = { accettata: 'accettata', rifiutata: 'rifiutata', in_attesa: 'in attesa di conferma' } as const;
  const titolo = { accettata: 'Iscrizione accettata', rifiutata: 'Iscrizione rifiutata', in_attesa: 'Iscrizione in attesa' } as const;
  // Prima decisione su una richiesta in attesa: messaggio "classico".
  if (statoPrecedente === 'in_attesa') {
    return stato === 'accettata'
      ? [titolo.accettata, `La tua iscrizione a "${nomeEvento}" è stata accettata. Ci vediamo lì!`]
      : [titolo.rifiutata, `La tua iscrizione a "${nomeEvento}" non è stata accettata questa volta.`];
  }
  // Ripensamento dell'admin: si dice da quale stato a quale.
  const a = stato === 'accettata' ? 'ad accettata' : `a ${nome[stato]}`;
  return [titolo[stato], `La tua iscrizione a "${nomeEvento}" è passata da ${nome[statoPrecedente]} ${a}.`];
}

/**
 * Cambia lo stato di una o più Iscrizioni (admin).
 *
 * Le accettazioni si salvano una alla volta, nell'ordine ricevuto: il database
 * (trigger iscrizioni_controlla_posti) rifiuta quelle oltre i Posti, quindi si
 * accettano le prime finché ci sono posti e ci si ferma al primo rifiuto.
 * Gli altri stati si salvano in un solo comando.
 *
 * Restituisce gli id salvati davvero e, se c'è stato, il messaggio d'errore.
 */
export async function aggiornaStatoIscrizioni(
  ids: string[],
  stato: StatoIscrizione,
): Promise<{ salvati: string[]; errore: string | null }> {
  if (ids.length === 0) return { salvati: [], errore: null };

  if (stato !== 'accettata') {
    const { error } = await supabase.from('iscrizioni_eventi').update({ stato }).in('id', ids);
    return error
      ? { salvati: [], errore: messaggioErroreIscrizione(error) }
      : { salvati: ids, errore: null };
  }

  const salvati: string[] = [];
  for (const id of ids) {
    const { error } = await supabase.from('iscrizioni_eventi').update({ stato }).eq('id', id);
    if (error) {
      const motivo = messaggioErroreIscrizione(error);
      const errore = salvati.length > 0
        ? `${motivo} ${salvati.length === 1 ? 'Accettata 1 iscrizione' : `Accettate ${salvati.length} iscrizioni`} su ${ids.length}.`
        : motivo;
      return { salvati, errore };
    }
    salvati.push(id);
  }
  return { salvati, errore: null };
}
