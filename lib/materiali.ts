import { supabase } from './supabase';

/**
 * Materiali degli Eventi.
 *
 * - tipo "link": `url` è un indirizzo esterno.
 * - tipo "file": `url` è il percorso nello spazio PRIVATO "materiali"
 *   (`{event_id}/{file}`). Si apre solo con un link temporaneo.
 *
 * Il database restituisce i Materiali solo all'admin e agli studenti con
 * Iscrizione accettata all'Evento; lo spazio "materiali" applica la stessa regola.
 */
export interface Materiale {
  id: string;
  event_id: string;
  titolo: string;
  tipo: 'link' | 'file';
  url: string;
  created_at?: string;
  /** Solo per i file: percorso nello spazio privato (quando `url` è già il link temporaneo). */
  percorso?: string;
}

const BUCKET = 'materiali';
const DURATA_LINK_SECONDI = 60 * 60;

const ePercorsoPrivato = (m: Pick<Materiale, 'tipo' | 'url'>) =>
  m.tipo === 'file' && !/^https?:\/\//.test(m.url);

/**
 * Carica i Materiali di un Evento; per i file sostituisce il percorso con un link
 * temporaneo (valido un'ora), da usare direttamente come href.
 * Un file senza link temporaneo (es. cancellato dallo spazio) non si mostra allo studente.
 */
export async function caricaMateriali(eventId: string): Promise<Materiale[]> {
  return (await caricaConLink(eventId)).filter(m => m.url !== '');
}

/**
 * Admin: come `caricaMateriali`, ma restituisce anche i file senza link temporaneo
 * (con `url` vuoto), così l'admin li vede e può eliminarli.
 */
export async function caricaMaterialiAdmin(eventId: string): Promise<Materiale[]> {
  return caricaConLink(eventId);
}

async function caricaConLink(eventId: string): Promise<Materiale[]> {
  const { data, error } = await supabase.from('materiali_eventi')
    .select('*').eq('event_id', eventId).order('created_at');
  if (error) { console.error('materiali_eventi error:', error); return []; }

  const materiali = (data ?? []) as Materiale[];
  const percorsi = materiali.filter(ePercorsoPrivato).map(m => m.url);
  if (percorsi.length === 0) return materiali;

  const { data: firmati, error: firmaErr } = await supabase.storage.from(BUCKET)
    .createSignedUrls(percorsi, DURATA_LINK_SECONDI);
  if (firmaErr) console.error('createSignedUrls error:', firmaErr);
  const linkPerPercorso = new Map((firmati ?? []).map(f => [f.path, f.signedUrl]));

  return materiali.map(m => ePercorsoPrivato(m)
    ? { ...m, url: linkPerPercorso.get(m.url) ?? '', percorso: m.url }
    : m);
}

/**
 * Admin: aggiunge un Materiale. Per un file, prima lo carica nello spazio privato
 * (in `url` si salva il percorso); se poi il salvataggio della riga fallisce,
 * il file appena caricato viene tolto, così non restano file orfani.
 * Restituisce il messaggio d'errore, o null se tutto è andato bene.
 */
export async function aggiungiMateriale(
  eventId: string,
  titolo: string,
  contenuto: { tipo: 'link'; url: string } | { tipo: 'file'; file: File },
): Promise<string | null> {
  let url: string;
  if (contenuto.tipo === 'file') {
    const nomeSicuro = contenuto.file.name.normalize('NFD').replace(/[^\w.-]+/g, '_');
    url = `${eventId}/${Date.now()}_${nomeSicuro}`;
    const { error } = await supabase.storage.from(BUCKET).upload(url, contenuto.file);
    if (error) return 'Errore upload: ' + error.message;
  } else {
    url = contenuto.url;
  }

  const { error: dbErr } = await supabase.from('materiali_eventi')
    .insert({ event_id: eventId, titolo, tipo: contenuto.tipo, url });
  if (!dbErr) return null;

  if (contenuto.tipo === 'file') {
    const { error: rmErr } = await supabase.storage.from(BUCKET).remove([url]);
    if (rmErr) console.error('File orfano non rimosso:', url, rmErr);
  }
  return 'Errore: ' + dbErr.message;
}

/**
 * Admin: elimina un Materiale. Per un file toglie PRIMA il file e poi la riga:
 * se la riga non si cancella, il Materiale resta visibile all'admin come
 * "File non trovato" e si può riprovare; mai un file senza riga che lo indichi.
 */
export async function eliminaMateriale(m: Materiale): Promise<string | null> {
  if (m.percorso) {
    const { error: rmErr } = await supabase.storage.from(BUCKET).remove([m.percorso]);
    if (rmErr) {
      console.error('Rimozione file materiale non riuscita:', rmErr);
      return 'Errore durante l\'eliminazione del file. Riprova.';
    }
  }
  const { error } = await supabase.from('materiali_eventi').delete().eq('id', m.id);
  if (error) return 'Errore durante l\'eliminazione. Riprova.';
  return null;
}
