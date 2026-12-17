// Import degli studenti universitari (es. Gioco Zero) da un file CSV — vedi docs/piano-lavori.md.
//
// Uso (dalla cartella del progetto):
//   node scripts/import/importa-universitari.mjs dev  <percorso/file.csv>            → prova a vuoto su Development
//   node scripts/import/importa-universitari.mjs dev  <percorso/file.csv> --esegui   → crea gli account su Development
//   node scripts/import/importa-universitari.mjs prod <percorso/file.csv> [--esegui] → idem su PRODUCTION
//   … <file.csv> --evento <event_id> [--esegui] → NON crea account: iscrive all'evento (stato 'accettata')
//     gli studenti del file che hanno già un account. Salta chi è già iscritto. Nessuna email né notifica.
//
// - Il file CSV (Excel → Salva con nome → "CSV UTF-8") NON va nel repository: tenerlo fuori dal progetto.
// - La chiave segreta (service_role) non sta in nessun file: si copia da Supabase e si lancia con
//     SUPABASE_SERVICE_ROLE_KEY="$(pbpaste)" node scripts/import/importa-universitari.mjs …
//   (la legge dagli appunti), oppure si incolla quando il programma la chiede.
// - Colonne usate: Nome, Cognome, Email, Ateneo, Corso di laurea. Tutte le altre sono ignorate
//   (telefono, CV, LinkedIn, città… non si importano: minimizzazione dei dati).
// - Gli account nascono con email confermata, senza password e senza email inviate: lo studente entra
//   con "Password dimenticata?". Il profilo lo crea il trigger handle_new_user dai metadati.
// - Le email già registrate vengono saltate: rilanciarlo non crea doppioni.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createClient } from '@supabase/supabase-js';

const PROD_REF = 'rneifgkgpabasmzfhkfg';
const UNIBO = 'Università di Bologna';
const UNIRSM = 'Università degli Studi della Repubblica di San Marino';

// ── Argomenti ────────────────────────────────────────────────────────────────
const [ambiente, percorsoCsv, ...altri] = process.argv.slice(2);
const esegui = altri.includes('--esegui');
const iEvento = altri.indexOf('--evento');
const eventoId = iEvento >= 0 ? altri[iEvento + 1] : null;
if (!['dev', 'prod'].includes(ambiente) || !percorsoCsv || (iEvento >= 0 && !eventoId)) {
  console.error('Uso: node scripts/import/importa-universitari.mjs dev|prod <file.csv> [--evento <event_id>] [--esegui]');
  process.exit(1);
}

let URL;
if (ambiente === 'prod') {
  URL = `https://${PROD_REF}.supabase.co`;
} else {
  const env = readFileSync(new globalThis.URL('../../.env.local', import.meta.url), 'utf8');
  URL = (env.match(/^VITE_SUPABASE_URL\s*=\s*["']?([^"'\s]+)/m) || [])[1];
  if (!URL || URL.includes(PROD_REF)) { console.error('STOP: .env.local non punta a Development.'); process.exit(1); }
}
const nomeAmbiente = ambiente === 'prod' ? 'PRODUCTION' : 'Development';

// ── Utilità ──────────────────────────────────────────────────────────────────
const normalizza = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const maschera = (email) => { const [u, d] = email.split('@'); return `${u[0]}***@${d}`; };
const emailValida = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const pulisci = (s) => (s ?? '').replace(/\s+/g, ' ').trim();

function leggiCsv(testo) {
  testo = testo.replace(/^﻿/, '');
  const primaRiga = testo.split(/\r?\n/, 1)[0];
  const sep = (primaRiga.match(/;/g) || []).length > (primaRiga.match(/,/g) || []).length ? ';' : ',';
  const righe = []; let riga = []; let campo = ''; let tra = false;
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i];
    if (tra) {
      if (c === '"' && testo[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') tra = false;
      else campo += c;
    } else if (c === '"') tra = true;
    else if (c === sep) { riga.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && testo[i + 1] === '\n') i++;
      riga.push(campo); righe.push(riga); riga = []; campo = '';
    } else campo += c;
  }
  if (campo !== '' || riga.length) { riga.push(campo); righe.push(riga); }
  return righe.filter(r => r.some(v => v.trim() !== ''));
}

function ateneo(valore) {
  const v = normalizza(valore);
  if (!v) return '';
  if (v.includes('bologna') || v.includes('unibo') || v.includes('alma mater')) return UNIBO;
  if (v.includes('san marino') || v.includes('unirsm') || v === 'rsm') return UNIRSM;
  return pulisci(valore); // "Altra università": il nome com'è nel file
}

function chiedi(domanda, nascosta = false) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (nascosta) rl._writeToOutput = (s) => { if (s.startsWith(domanda)) rl.output.write(domanda); };
    rl.question(domanda, (r) => { rl.close(); if (nascosta) process.stdout.write('\n'); resolve(r.trim()); });
  });
}

// ── Lettura del file ─────────────────────────────────────────────────────────
const righe = leggiCsv(readFileSync(percorsoCsv, 'utf8'));
if (righe.length < 2) { console.error('Il file non contiene righe di dati.'); process.exit(1); }
const intest = righe[0].map(normalizza);
const col = {
  nome: intest.indexOf('nome'),
  cognome: intest.indexOf('cognome'),
  email: intest.indexOf('email'),
  ateneo: intest.indexOf('ateneo'),
  corso: intest.findIndex(h => h.startsWith('corso di laurea')),
};
const mancanti = Object.entries(col).filter(([, i]) => i < 0).map(([k]) => k);
if (mancanti.length) {
  console.error(`Colonne non trovate: ${mancanti.join(', ')}.\nIntestazioni lette: ${righe[0].join(' | ')}`);
  process.exit(1);
}

const studenti = []; const problemi = []; const visti = new Set(); const atenei = new Map();
righe.slice(1).forEach((r, i) => {
  const n = i + 2; // numero di riga come in Excel
  const s = {
    riga: n,
    nome: pulisci(r[col.nome]), cognome: pulisci(r[col.cognome]),
    email: pulisci(r[col.email]).toLowerCase(),
    ateneoFile: pulisci(r[col.ateneo]), corso: pulisci(r[col.corso]),
  };
  s.school = ateneo(s.ateneoFile);
  const err = [];
  if (!s.nome) err.push('nome vuoto');
  if (!s.cognome) err.push('cognome vuoto');
  if (!emailValida(s.email)) err.push(s.email ? 'email non valida' : 'email vuota');
  else if (visti.has(s.email)) err.push('email ripetuta nel file');
  if (!s.school) err.push('ateneo vuoto');
  if (!s.corso) err.push('corso di laurea vuoto');
  if (err.length) { problemi.push(`riga ${n}: ${err.join(', ')}`); return; }
  visti.add(s.email);
  atenei.set(`${s.ateneoFile} → ${s.school}`, (atenei.get(`${s.ateneoFile} → ${s.school}`) || 0) + 1);
  studenti.push(s);
});

// ── Collegamento a Supabase ──────────────────────────────────────────────────
console.log(`\nProgetto: ${nomeAmbiente} (${URL})`);
const cosa = eventoId ? `iscrive all'evento ${eventoId}` : 'crea gli account';
console.log(`Modalità: ${esegui ? `ESECUZIONE — ${cosa}` : `prova a vuoto (${cosa}) — non cambia nulla`}\n`);
// La chiave può arrivare dagli appunti: SUPABASE_SERVICE_ROLE_KEY="$(pbpaste)" node … (non resta nella cronologia).
const chiave = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  || await chiedi('Chiave segreta service_role (non viene mostrata): ', true);
if (!chiave) { console.error('Nessuna chiave inserita.'); process.exit(1); }
const supabase = createClient(URL, chiave, { auth: { persistSession: false, autoRefreshToken: false } });

const esistenti = new Map(); // email → id dell'account
for (let page = 1; ; page++) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) { console.error(`Errore di collegamento (chiave o progetto sbagliati?): ${error.message}`); process.exit(1); }
  data.users.forEach(u => u.email && esistenti.set(u.email.toLowerCase(), u.id));
  if (data.users.length < 1000) break;
}
if (eventoId) await iscriviAllEvento(); // termina il programma
const daCreare = studenti.filter(s => !esistenti.has(s.email));
const giaPresenti = studenti.filter(s => esistenti.has(s.email));

// ── Riepilogo ────────────────────────────────────────────────────────────────
console.log(`\nRighe nel file: ${righe.length - 1}`);
console.log(`Valide: ${studenti.length}   Con problemi (saltate): ${problemi.length}`);
problemi.forEach(p => console.log(`  ✗ ${p}`));
console.log('\nAtenei (nel file → nel profilo):');
[...atenei].forEach(([k, v]) => console.log(`  ${v} × ${k}`));
console.log(`\nGià registrati su JumpIn (saltati): ${giaPresenti.length}`);
giaPresenti.forEach(s => console.log(`  • riga ${s.riga}: ${maschera(s.email)}`));
console.log(`Account da creare: ${daCreare.length}`);

if (!esegui) { console.log('\nProva a vuoto: nessun account creato. Per crearli aggiungi --esegui.'); process.exit(0); }
if (!daCreare.length) { console.log('\nNiente da creare.'); process.exit(0); }

const conferma = ambiente === 'prod' ? 'PRODUCTION' : 'SI';
const risposta = await chiedi(`\nCreo ${daCreare.length} account su ${nomeAmbiente}. Scrivi ${conferma} per continuare: `);
if (risposta !== conferma) { console.log('Annullato: nessun account creato.'); process.exit(0); }

// ── Creazione ────────────────────────────────────────────────────────────────
let creati = 0; const errori = []; const idCreati = [];
for (const s of daCreare) {
  const { data, error } = await supabase.auth.admin.createUser({
    email: s.email,
    email_confirm: true,
    user_metadata: {
      first_name: s.nome, last_name: s.cognome, school: s.school,
      tipo_studente: 'universita', corso_laurea: s.corso,
    },
  });
  if (error) { errori.push(`riga ${s.riga} (${maschera(s.email)}): ${error.message}`); continue; }
  creati++; idCreati.push(data.user.id);
  process.stdout.write(`\r  creati ${creati}/${daCreare.length}`);
}
console.log(`\n\nCreati: ${creati}   Errori: ${errori.length}`);
errori.forEach(e => console.log(`  ✗ ${e}`));

// Verifica: i profili creati dal trigger devono essere universitari con il corso.
if (idCreati.length) {
  const { data, error } = await supabase.from('profiles')
    .select('id, tipo_studente, corso_laurea, school').in('id', idCreati);
  if (error) console.log(`Verifica dei profili non riuscita: ${error.message}`);
  else {
    const ok = data.filter(p => p.tipo_studente === 'universita' && p.corso_laurea && p.school).length;
    console.log(`Verifica profili: ${ok}/${idCreati.length} universitari con ateneo e corso.`);
  }
}

// ── Iscrizione all'evento (--evento) ─────────────────────────────────────────
// Inserisce righe in iscrizioni_eventi con stato 'accettata' (chiave service_role: le policy RLS non
// si applicano, il trigger dei posti sì). Non crea notifiche: nessuna regola del DB le genera all'inserimento.
async function iscriviAllEvento() {
  const { data: ev, error: errEv } = await supabase.from('events')
    .select('id, name, event_date, event_end, aperto_a, max_partecipanti').eq('id', eventoId).maybeSingle();
  if (errEv) { console.error(`Errore nella lettura dell'evento: ${errEv.message}`); process.exit(1); }
  if (!ev) { console.error(`Evento "${eventoId}" non trovato su ${nomeAmbiente}.`); process.exit(1); }

  const conAccount = studenti.filter(s => esistenti.has(s.email));
  const senzaAccount = studenti.filter(s => !esistenti.has(s.email));
  const ids = conAccount.map(s => esistenti.get(s.email));
  const { data: gia, error: errGia } = await supabase.from('iscrizioni_eventi')
    .select('user_id, stato').eq('event_id', eventoId).in('user_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
  if (errGia) { console.error(`Errore nella lettura delle iscrizioni: ${errGia.message}`); process.exit(1); }
  const statoGia = new Map(gia.map(r => [r.user_id, r.stato]));
  const { count: accettate } = await supabase.from('iscrizioni_eventi')
    .select('id', { count: 'exact', head: true }).eq('event_id', eventoId).eq('stato', 'accettata');
  const daIscrivere = conAccount.filter(s => !statoGia.has(esistenti.get(s.email)));

  console.log(`\nEvento: ${ev.name} (${ev.event_date}${ev.event_end && ev.event_end !== ev.event_date ? ` → ${ev.event_end}` : ''}), aperto a: ${ev.aperto_a}`);
  console.log(`Posti: ${ev.max_partecipanti ?? 'senza limite'}   Iscrizioni accettate oggi: ${accettate ?? 0}`);
  console.log(`\nStudenti validi nel file: ${studenti.length}   Con problemi (saltati): ${problemi.length}`);
  problemi.forEach(p => console.log(`  ✗ ${p}`));
  console.log(`Senza account su JumpIn (saltati): ${senzaAccount.length}`);
  senzaAccount.forEach(s => console.log(`  • riga ${s.riga}: ${maschera(s.email)}`));
  console.log(`Già iscritti (saltati, stato invariato): ${statoGia.size}`);
  [...new Set(gia.map(r => r.stato))].forEach(st => console.log(`  • ${gia.filter(r => r.stato === st).length} × ${st}`));
  console.log(`Iscrizioni da creare (accettate): ${daIscrivere.length}`);
  if (ev.max_partecipanti != null && (accettate ?? 0) + daIscrivere.length > ev.max_partecipanti)
    console.log(`⚠️  Supera i posti (${ev.max_partecipanti}): il database rifiuterà le iscrizioni oltre il limite.`);

  if (!esegui) { console.log('\nProva a vuoto: nessuna iscrizione creata. Per crearle aggiungi --esegui.'); process.exit(0); }
  if (!daIscrivere.length) { console.log('\nNiente da fare.'); process.exit(0); }
  const conferma = ambiente === 'prod' ? 'PRODUCTION' : 'SI';
  const risposta = await chiedi(`\nIscrivo ${daIscrivere.length} studenti a "${ev.name}" su ${nomeAmbiente}. Scrivi ${conferma} per continuare: `);
  if (risposta !== conferma) { console.log('Annullato: nessuna iscrizione creata.'); process.exit(0); }

  let fatte = 0; const errori = [];
  for (const s of daIscrivere) {
    const { error } = await supabase.from('iscrizioni_eventi')
      .insert({ event_id: eventoId, user_id: esistenti.get(s.email), stato: 'accettata' });
    if (error) errori.push(`riga ${s.riga} (${maschera(s.email)}): ${error.message}`);
    else { fatte++; process.stdout.write(`\r  iscritti ${fatte}/${daIscrivere.length}`); }
  }
  console.log(`\n\nIscrizioni create: ${fatte}   Errori: ${errori.length}`);
  errori.forEach(e => console.log(`  ✗ ${e}`));
  const { count: dopo } = await supabase.from('iscrizioni_eventi')
    .select('id', { count: 'exact', head: true }).eq('event_id', eventoId).eq('stato', 'accettata')
    .in('user_id', conAccount.map(s => esistenti.get(s.email)));
  console.log(`Verifica: ${dopo ?? '?'}/${conAccount.length} studenti del file risultano iscritti con stato accettata.`);
  process.exit(0);
}
