# docs/piano-lavori.md

Piano di lavoro **temporaneo** della revisione completa di JumpIn, iniziata il 18/11/2026 sul branch `refactor/review-architettura`.
È il punto di partenza per ogni nuova sessione: leggilo prima di tutto, insieme a [CLAUDE.md](../CLAUDE.md) e [GLOSSARY.md](../GLOSSARY.md).
Quando tutto è concluso, il file va eliminato e i contenuti stabili riportati in [database.md](database.md) e [architettura.md](architettura.md).

---

## Obiettivo

Migliorare l'applicazione con una revisione completa del codice, usando le skill installate in `~/.claude/skills/`:

| Skill | Ruolo nel progetto |
|---|---|
| `/grill-with-docs` (grilling + domain-modeling) | ✅ Fatto: ha prodotto [GLOSSARY.md](../GLOSSARY.md) e le regole di dominio |
| `/improve-codebase-architecture` | Da fare: report HTML dei candidati al refactoring, poi grilling sul candidato scelto |
| `/thermo-nuclear-code-quality-review` | Da fare: review severa del diff di ogni refactoring |
| `/code-review`, `/security-review` | Da fare: bug e sicurezza del diff prima del merge |

Le skill `grill-with-docs`, `improve-codebase-architecture` e `thermo-nuclear-code-quality-review` si avviano **solo** se l'utente scrive il comando.

## ▶ DA QUI SI RIPARTE (17/12/2026, sera)

**Universitari online ✅**, **Resend attivo ✅** e **studenti di Gioco Zero importati ✅** (recupero password, vedi "Stato") (17/12/2026): `supabase/universitari.sql` eseguito su **Production** e verificato (superiori = 31, eventi `tutti` = 4, permessi con `tipo_studente` e `corso_laurea`, trigger `true`); merge di `feature/universitari` su `main` (`e1abc53`), pubblicato su Vercel e provato dall'utente sul sito (registrazione, profilo, catalogo, admin ed export). Il branch `feature/universitari` è unito e si può eliminare. `.claude/settings.local.json` ha solo permessi locali dell'utente (non va committato).

**Prossimi lavori, in ordine:**
1. ✅ **Import degli studenti di Gioco Zero** (17/12/2026): `scripts/import/importa-universitari.mjs` provato su Development (un account di prova: recupero password, profilo e admin ok, poi eliminato) ed eseguito su **Production**: 35 account creati (26 Università di Bologna, 8 San Marino, 1 Poliarte), 0 errori, 35/35 profili verificati; nessuna email inviata. Con `--evento` (provato su Development) i 35 sono iscritti all'evento `gioco_zero_sfida_allultimo_millimetro` (1–2/12, già concluso) con stato `accettata`: evento pieno (36/36), nessuna notifica. **Presenze non registrate**: niente attestato né badge finché l'admin non le aggiunge (correzione di ingresso e uscita, punto 2), e solo per chi ha partecipato davvero. Gli studenti li avvisa l'utente con i propri canali ("Password dimenticata?" su jumpindeploy.vercel.app con l'email data a Gioco Zero), **in due gruppi** per il limite di 30 email all'ora: prima i 26 di Bologna, il giorno dopo gli altri 9. In parallelo: alias `supporto` su jumpin.work da chiedere al responsabile.
2. **Correzione di ingresso e uscita da parte dell'admin** (sezione sotto). Branch nuovo da `main`.
3. **Disattivazione delle aziende** (sezione sotto).
4. Revisione dell'architettura ("Prossimi passi", punto 3).

Modo di lavorare richiesto dall'utente: un punto alla volta, prima spiegare in parole semplici cosa si fa e aspettare il via; indicare sempre in grassetto il progetto (Development/Production) di ogni query.

## Stato all'11/12/2026

- **Online** ✅: secondo merge su `main` l'11/12/2026 (`defb57f`), pubblicato su Vercel: blocco C (grafica delle iscrizioni), "Cambia stato" nell'admin, correzioni della code review del 10/12. Primo merge il 09/12 (`03bca28`).
- **Database** (Dev e Prod allineati): Fase 1 ✅ (script di ripristino cancellati il 10/12); Fase 2 ✅ voci 0, 1, 4–9, 5-bis, 10a, 10b; ⏸ voci 2–3 (badge automatico rinviato). Nessuna modifica al DB dal 09/12.
- **Rinviati alla revisione dell'architettura**: punti 7–9 della code review del 09/12 e punti 4 e 7 di quella del 10/12 (schermate iscrizioni duplicate tra `AdminEventi` e `AdminCandidature`, salvataggio condizionato dello stato).
- ⚠️ **Repository GitHub pubblico**: l'11/12 le email dei 12 studenti sono state tolte da `supabase/fase2_voce0_iscrizioni_storiche.sql` (restano gli id), ma restano leggibili nella storia (commit `982f268`). Decisione dell'utente: **non** riscrivere la storia. Il repository privato richiede Vercel Pro (con Hobby un repository privato di un'organizzazione non si pubblica). Valutazione GDPR (registro delle violazioni) a cura dell'utente. Mai più dati personali nei file del repository: usare gli id. Dal 11/12 il pre-commit (`.githooks/check-email.sh`) blocca le email vere nelle righe aggiunte. Non premere "Change visibility" su GitHub finché non si conosce il piano Vercel (non ancora verificato).
- ✅ **Email con Resend** (attiva dal 17/12/2026 su Development e Production): dominio **`jumpin.work`** verificato in Resend (regione Irlanda; record DNS inseriti su Aruba dal responsabile dell'utente). Supabase Auth spedisce via SMTP personalizzato: host `smtp.resend.com`, porta `465`, utente `resend`, mittente JumpIn `<noreply@jumpin.work>`, una chiave API *Sending access* per progetto (`jumpin-supabase-development`, `jumpin-supabase-production`; mai nel codice né in chat). Si usa **solo per il recupero password**: modello in italiano `supabase/email-templates/recupero-password.html` (oggetto "Reimposta la password di JumpIn"), incollato a mano su Dev e Prod e provato sui due siti. Conferma email alla registrazione e notifiche di sicurezza di Supabase restano spente. Production: Site URL e Redirect URLs su `https://jumpindeploy.vercel.app`; limite Supabase **30 email all'ora** (Authentication → Rate Limits; piano gratuito Resend 100 al giorno). In caso di problemi: spegnere "Enable Custom SMTP" in Supabase. **Da fare**: chiedere al responsabile un alias `supporto` sul dominio jumpin.work (inoltro a una casella esistente) per le domande degli studenti — `noreply@` non è adatto — e poi aggiungere al modello la riga "Hai domande o problemi? Scrivi a" seguito dall'indirizzo dell'alias".
- Lezione del 09/12: alcune query sono state eseguite per errore in Production invece che in Development. Indicare sempre in grassetto il progetto su cui eseguire ogni query.

---

## Studenti universitari — ✅ online dal 17/12/2026 (Development 15/12, Production 17/12)

Nuova funzione: anche gli studenti universitari possono registrarsi. **Progettata, grilling concluso il 15/12**: nessuna modifica ancora al codice né al database. Bozza cliccabile della registrazione: https://claude.ai/artifact/SwL3m7KkCmBPYZiZaJmqiB (privata). Documento per il responsabile su Drive: "JumpIn – Percorso studente e apertura agli universitari (dicembre 2026)".

**Decisioni prese**
- **Un solo account** per persona, con un tipo: `superiori` o `universita` (per ora solo questi due). Lo studente cambia il tipo dal proprio profilo e conserva storico, attestati e badge.
- **Registrazione in due passi**: 1) scelta superiori/università con due card grandi (un clic porta al passo 2); 2) il form di oggi. "← Indietro" torna alla scelta senza perdere i dati.
- **Universitari**: Università da elenco (Università di Bologna, Università degli Studi della Repubblica di San Marino, "Altra università" con testo libero) + **Corso di laurea** obbligatorio, testo libero. Niente anno di corso. Superiori: campi invariati, senza corso.
- Status **autodichiarato**, qualsiasi email (nessuna email istituzionale).
- Campo Scuola: niente più preselezione su "Liceo Scientifico A. Einstein" → "Seleziona la scuola" (oggi chi non lo tocca risulta iscritto lì).
- **Catalogo unico**: nuovo campo dell'evento "Aperto a" (Tutti / Solo superiori / Solo università, default Tutti; eventi esistenti → Tutti), nel form `EventoForm` di `AdminEventi.tsx` accanto a Tipo e Azienda, come **componente in un file a parte** (il file è già enorme).
- Catalogo studente: etichetta del pubblico su ogni esperienza; filtri "Superiori" / "Università" attivabili e disattivabili; all'apertura è attivo **solo il filtro del tipo dello studente** (deciso il 15/12, prima erano entrambi); gli eventi "Tutti" compaiono se almeno un filtro è attivo.
- **Home studente** ("Da non perdere" e "Esperienze in evidenza"): mostra **tutti** gli eventi come oggi, con l'etichetta del pubblico (nessun filtro per tipo).
- Admin: etichetta "Aperto a" anche nella lista eventi. Esperienza non rivolta al proprio tipo: pulsante disattivato "Riservata a…" (nessuna regola nel DB: l'admin approva comunque ogni iscrizione).
- **Offerte di lavoro**: uguali per tutti.
- **Cambio di tipo e "Riservata a…"** (confermato il 15/12 dopo la code review): lo studente può cambiare il proprio tipo dal profilo, quindi "Riservata a…" si può aggirare e una regola nel DB non proteggerebbe nulla. Resta solo nell'app (un unico controllo in `richiediIscrizione`); il controllo vero è l'admin, che approva ogni iscrizione e vede il tipo dello studente.
- **Database** (script `supabase/universitari.sql`): in `profiles` nuove colonne `tipo_studente` (`superiori | universita`) e `corso_laurea`, con vincolo nel DB: vuota se `superiori` (passando alle superiori l'app la svuota); in `events` la colonna `aperto_a` con un solo valore (`tutti | superiori | universita`), non una lista; `school` **resta** e contiene anche il nome dell'università (liste, export e `{{nome_scuola}}` degli attestati continuano a funzionare). Le nuove colonne vanno aggiunte ai permessi di modifica per colonna (`sicurezza_fase1.sql`). Studenti già registrati → `superiori`. Il trigger `handle_new_user` dovrà copiare i nuovi metadati.
- **Profilo studente**: tipo, istituto e corso di laurea modificabili (oggi la scuola è in sola lettura nell'interfaccia); data di nascita resta modificabile solo dall'admin.
- **Admin**: tipo (con filtro) e corso in lista Studenti, `StudenteModal` e **tutti** gli export CSV; solo il tipo nelle tabelle a schermo di iscrizioni, eventi e feedback. Etichetta "Scuola" → "Istituto" **solo nell'interfaccia** (la colonna resta `school`).
- **Rinviati** (vedi da-definire.md): attestati per gli universitari, interessi e obiettivi dell'onboarding, notifiche mirate a un solo gruppo.

- **Passo 1 della registrazione**: titolo **"Sei uno studente di…"** (le due card completano la frase), sottotitolo "Ti mostreremo le esperienze adatte al tuo percorso.". Tolta la scritta "Dashboard" sotto il logo (`App.tsx`, residuo).
- **Data di nascita** obbligatoria nella registrazione anche per gli universitari. Unica eccezione: gli studenti di Gioco Zero importati (vedi sotto), che restano senza data.
- **Studenti di Gioco Zero** (prevalentemente Bologna e San Marino): import con **script locale** che usa le funzioni admin ufficiali di Supabase (niente SQL diretto su `auth.users`/`auth.identities`: account che rischiano di non accedere). Chiave di servizio solo sul computer dell'utente, mai nel repo; il file con i dati **non va nel repo**. Account con email confermata e profilo compilato (`universita`, università in `school`, `corso_laurea`), nessuna email inviata. Il file ha nome e cognome, email, università e corso, telefono: il **telefono non si importa** (il profilo non ha il campo, minimizzazione dei dati); la **data di nascita manca** → eccezione: resta vuota, la compila l'admin dalla scheda studente se serve. Prima prova su **Development** con 1–2 account. Da fare **dopo l'attivazione di Resend**: gli studenti entrano con "Password dimenticata?" e senza SMTP personalizzato Supabase invia pochissime email all'ora.

**Ordine di implementazione** (branch `feature/universitari`, prima su Development):
1. ✅ Database (`supabase/universitari.sql`), applicato su **Development** il 15/12.
2. ✅ Registrazione in due passi (`components/Registrazione.tsx`), provata su Development.
3. ✅ Profilo: "Percorso di studio" modificabile (`components/PercorsoStudio.tsx`), provato nei due sensi.
4. ✅ "Aperto a" nel form evento e colonna nella lista admin; etichetta, filtri del catalogo e "Riservata a…" in catalogo, dettaglio e Home (`lib/pubblico.ts`). Provato il 15/12 con un universitario (riservata) e uno delle superiori (Partecipa). Nella colonna stretta "Da non perdere" l'etichetta compare solo per gli eventi riservati a un gruppo.
5. ✅ Colonne admin ed export (15/12, provato dall'utente su Development): tipo (filtro) e corso in lista Studenti; scheda studente con tipo, istituto da elenco (`components/SceltaIstituto.tsx`, da scegliere di nuovo se cambia il tipo) e corso; colonna "Istituto" con il tipo nelle tabelle di iscrizioni, attività, candidature e feedback (`pages/admin/CellaIstituto.tsx`); tre export CSV con Tipo, Istituto, Corso di laurea, valori tra virgolette e BOM (`lib/csv.ts`); filtro "Anno nascita" corretto per chi non ha la data.
6. ✅ (17/12/2026) Production, in quest'ordine: a) confronto su Production della query di sola lettura usata su Development (colonne, trigger `handle_new_user`, permessi per colonna); b) `/code-review` del branch; c) `universitari.sql` su Production senza eventi in corso, con verifica; d) merge di `feature/universitari` su `main` (pubblicazione su Vercel). Prima il DB: il codice vecchio funziona con le colonne nuove, il codice nuovo no senza.
7. ✅ Import Gioco Zero (17/12/2026, 35 account su Production).

Code review del 15/12 (`/code-review` sul branch): corretti i punti 1, 3–8 (controllo "Aperto a" in un solo punto, scheda admin con istituto e corso obbligatori, download CSV, export dello studente, registrazione con il menu istituto comune, filtri Tipo/Istituto collegati); punto 2 lasciato (il trigger non trova mai un profilo già esistente); **punto 9 rinviato**: in `.githooks/check-email.sh` una riga aggiunta che inizia con "++ " viene scambiata per l'intestazione di un file e non è controllata.

Dati di prova su **Development**: i tre account di prova (`prova.universitario`, `prova.registrazione`, `prova.superiori` @example.com) eliminati il 15/12 dall'admin (con iscrizioni e dati collegati); resta l'evento "Capire l'AI" modificato per le prove (date 22–23/12/2026, nuova scadenza; "Aperto a" rimesso su Tutti).

---

## Correzione di ingresso e uscita da parte dell'admin — decisa il 15/12/2026, da fare dopo gli universitari

Caso tipico: lo studente arriva alle 9:00 ma scansiona il QR d'ingresso alle 10:30 (es. non riusciva ad accedere); oppure dimentica di scansionare l'uscita. Oggi l'admin può solo leggere `attendances`.

**Decisioni**
- L'admin può **correggere l'orario** di un ingresso o un'uscita esistenti e **aggiungere** quelli mancanti, con data e ora. **Niente cancellazione.**
- Solo per studenti con **Iscrizione accettata**, solo **nei giorni dell'evento** (ora italiana), solo admin: regole **nel database** (nuove policy su `attendances` con `auth_is_admin()`), non solo nell'app. Lo studente continua a fare solo la scansione QR in tempo reale (`attendances_insert_own` invariata).
- **Tracciabilità**: ogni riga segnata come QR o inserita dall'admin; per gli orari corretti si conservano orario originale, chi e quando. Scritti da un trigger del DB (non falsificabili dall'app). In tabella un'etichetta "manuale".
- Effetto voluto: un'uscita aggiunta dall'admin completa la Partecipazione e sblocca l'attestato come una scansione.
- Interfaccia: Admin → Eventi → iscrizioni → scheda **Attività**; correzione dell'orario sulla riga; per chi non ha scansionato affatto un pulsante a parte **"Registra presenza"** che apre una finestra con la scelta dello studente (la tabella resta com'è).
- Da fare: **branch nuovo da `main` dopo la pubblicazione degli universitari**; prima Development, poi Production. Aggiornare `GLOSSARY.md` ("Scansione" oggi è solo la lettura del QR: serve il termine per la registrazione fatta dall'admin), `docs/database.md` e `architettura.md`.

---

## Disattivazione delle aziende — decisa il 15/12/2026, da fare dopo gli universitari

Oggi nell'app non si può eliminare un'azienda (solo da Supabase: per gli script, `events.azienda_id` diventa NULL e `job_positions` viene cancellata a cascata, con le candidature; da verificare sul DB vero). Lo stato `disattivo` esiste ma è un interruttore nascosto nella scheda azienda → "Accesso", descritto come accesso al portale (fermo); oggi toglie l'azienda solo dall'elenco aziende degli studenti, mentre le sue offerte restano visibili in Job.

**Decisioni**
- "Rimuovere" un'azienda = **disattivarla**, non eliminarla, con l'interruttore che esiste già (scheda azienda → "Accesso" → "Stato accesso"): **nessun pulsante nuovo** (deciso dall'utente). Da cambiare la descrizione ("Attiva o disattiva l'accesso alla piattaforma" si riferisce al portale fermo) e aggiungere una conferma prima di spegnerlo. Nota: la lista "Ultimi accessi" sotto l'interruttore è finta (date fisse nel codice).
- L'azienda resta nel database: **gli eventi non vengono toccati** (conclusi e futuri), continuano a mostrarne il nome.
- Le sue **posizioni lavorative attive passano a `chiuso`**: spariscono dalla sezione Job degli studenti, restano nell'admin con le candidature; se l'azienda viene riattivata l'admin può riaprirle a mano. Le bozze restano bozze.
- Da valutare in implementazione: chiusura delle offerte nello stesso passaggio della disattivazione (funzione o trigger nel DB, così non resta a metà), finestra di conferma che dice quante offerte verranno chiuse.

---

## Fatto

1. **Glossario e regole di dominio** (grilling, Q1–Q30): [GLOSSARY.md](../GLOSSARY.md), [da-definire.md](da-definire.md), [problemi-noti.md](problemi-noti.md).
2. **Fase 1 — Sicurezza** (18/11, Dev e Prod): dettagli sotto.
3. **Fase 2 — Regole nel database** (19/11, Dev e Prod): tabella sotto.
4. **Bug DB** (19/11): `profiles_update_admin`, RPC `delete_user` (`supabase/bug_profilo_admin_elimina_account.sql`).
5. **Codice, blocchi A e B** (19/11): nuovi moduli `lib/iscrizioni.ts` e `lib/materiali.ts`; elenco in "Modifiche all'interfaccia".

---

## Prossimi passi, in ordine

1. **Repository pubblico**: email tolte dai file l'11/12; resta da decidere se passare a Vercel Pro e rendere privato il repository (vedi Stato).
1-bis. ✅ **Resend** (17/12/2026): attivo per il recupero password su Development e Production (dettagli in "Stato"). Decisioni del grilling dell'11/12: Q1 solo email Auth (recupero password), notifiche via email rinviate (da-definire.md); Q2 conferma email alla registrazione spenta; Q3 prima Development, chiavi separate; Q4 mittente "JumpIn"; Q5 modelli in `supabase/email-templates/`, incollati a mano. Resta l'alias `supporto` su jumpin.work.
2. ✅ **Blocco C — grafica delle iscrizioni** (10/12/2026, provato su Development, online dall'11/12): posti esauriti (c'era già); "Iscrizioni aperte fino al…" / "Iscrizioni chiuse" con la regola del DB (`statoIscrizioni` in `lib/date.ts`); "Cancella Iscrizione" solo fino al giorno prima dell'inizio; avviso nella conferma di annullamento a iscrizioni chiuse; messaggi della scheda Materiali per stato dell'iscrizione (`MaterialiVuoti`); "Richiesta inviata" nella Home; errori con icona rossa in Esperienze; admin: ✓/✗ per le iscrizioni in attesa e "Cambia stato" (`CambiaStatoIscrizione`) per accettate e rifiutate, con notifiche secondo lo stato precedente. Decisione: il pulsante "Inquadra QR" resta sempre visibile (la scansione fuori dai giorni dell'evento è rifiutata con messaggio).
2-bis. ✅ **Studenti universitari — online dal 17/12/2026, prima della revisione dell'architettura** (decisione del 15/12/2026): c'è un'esigenza concreta (studenti di Gioco Zero), la revisione dell'architettura non ha scadenze. Grilling ✅ concluso il 15/12; prossimo passo l'implementazione su un **branch nuovo da `main`** (es. `feature/universitari`), con le aggiunte in componenti separati per non far crescere `AdminEventi.tsx`, `AdminCandidature.tsx` e `ProfileSettingsPage.tsx`. La revisione dell'architettura partirà poi dal codice già aggiornato.
3. **Revisione dell'architettura** (dopo gli universitari): `/improve-codebase-architecture`, poi un candidato alla volta: grilling → refactoring → `/thermo-nuclear-code-quality-review` + `/code-review`. Primo candidato probabile: logica "Partecipazione completata" / sblocco attestato duplicata in 5 file, da allineare alle regole (Iscrizione accettata, ora italiana) — ex blocco D. Altri: `AdminEventi.tsx` (~1500 righe), schermate iscrizioni duplicate tra `AdminEventi` e `AdminCandidature`. Insieme all'unificazione: salvataggio condizionato dello stato delle iscrizioni ("cambia solo se è ancora quello che vedevo"), per evitare notifiche doppie o sbagliate quando due admin modificano la stessa iscrizione (code review del 10/12, punto 4, rinviato).

---

## Come applicare le skill (procedimento della revisione)

Le skill sono in `~/.claude/skills/`. Tre si avviano **solo scrivendo il comando** (hanno `disable-model-invocation: true`); le altre tre sono "di base" e vengono richiamate da quelle.

**Skill di base** (non si usano da sole):
- `codebase-design` — vocabolario per progettare moduli "profondi": **modulo**, **interfaccia**, **profondità** (tanta logica dietro un'interfaccia piccola), **seam** (punto in cui cambiare comportamento senza toccare chi chiama), **adapter**, **leverage**, **locality**. Principi: *deletion test* (se cancello il modulo la complessità sparisce o si sparge in N file?), "l'interfaccia è la superficie di test", "un adapter = seam ipotetico, due = seam reale".
- `domain-modeling` — tiene aggiornati `GLOSSARY.md` (solo termini di dominio, niente dettagli tecnici) e `docs/adr/` (decisioni difficili da annullare, sorprendenti e frutto di un vero compromesso: solo se tutte e tre).
- `grilling` — domande a turni, numerate, ciascuna con risposta consigliata; i fatti li cerca Claude nel codice, le decisioni sono dell'utente; si agisce solo quando l'utente conferma che la comprensione è condivisa.

**Procedimento, un giro per ogni candidato:**

| Passo | Comando | Cosa succede | Stato |
|---|---|---|---|
| 0 | — | Lavorare sempre su un branch (push su `main` = produzione) | ✅ `refactor/review-architettura` |
| 1 | `/grill-with-docs` | Intervista sul dominio → `GLOSSARY.md`, regole, questioni aperte | ✅ Fatto (Q1–Q30) |
| 2 | `/improve-codebase-architecture` | Parte dalla storia dei commit (zone che cambiano spesso), esplora il codice con un sub-agente, scrive un **report HTML** in una cartella temporanea (non nel repo) con i **candidati**: file, problema, soluzione, benefici, diagramma prima/dopo, forza (*Strong / Worth exploring / Speculative*) e una raccomandazione finale. Poi chiede quale esplorare | Da fare |
| 3 | (automatico nel passo 2) | **Grilling** sul candidato scelto: forma del nuovo modulo, cosa sta dietro il seam, quali test. Nuovi termini → `GLOSSARY.md`; candidato rifiutato per un motivo importante → ADR, così le review future non lo ripropongono | Da fare |
| 4 | — | Implementazione sul branch, `npm run build`, aggiornamento di `docs/architettura.md` | Da fare |
| 5 | `/thermo-nuclear-code-quality-review` | Review severa **del diff** (non dell'intero repo: su un branch senza modifiche non ha nulla da guardare, oppure le si indicano i file): file oltre 1000 righe, `if` sparsi, astrazioni inutili, logica duplicata, "code judo" | Da fare |
| 6 | `/code-review`, `/security-review` | Bug e sicurezza del diff (`/security-review` obbligatoria se si toccano chiamate Supabase o policy) | Da fare |
| 7 | — | Si torna al passo 3 con il candidato successivo | — |

Candidati probabili (da confermare col report): `AdminEventi.tsx` (~1560 righe), `ProfileSettingsPage.tsx` (~1017), logica "Partecipazione completata" / sblocco attestato duplicata in 5 file, chiamate Supabase sparse nei componenti.

Decisioni che arriveranno nel grilling dell'architettura:
- **Supabase nei componenti**: CLAUDE.md dice "chiamate Supabase direttamente nei componenti", le skill spingeranno verso moduli di accesso ai dati → decidere e registrare come ADR.
- **Test**: il progetto non ne ha; valutare almeno i test della logica pura (Partecipazione completata, sblocco attestato, date in ora italiana).
- Non mischiare con GSD (cartella `.planning/`, installato a giugno).

---

## Metodo per le modifiche al database (concordato con l'utente)

Massima cautela: **mai sperimentare su Production**. Claude non ha accesso a Supabase: scrive le query, l'utente le esegue nel SQL Editor e incolla i risultati.

1. Script **transazionale** (tutto o niente) + script di **ripristino**, salvati in `supabase/`.
2. Applicazione su **Development** (ref `mdybkor…`; l'app in locale `npm run dev` usa Development).
3. Prove con `scripts/sicurezza/` (attacco rifiutato + uso normale funzionante) e prova a mano dell'app.
4. Prima di Production: **query delle impronte** su Production e confronto con Development (vedi sotto).
5. Applicazione su **Production** (ref `rneifgkgpabasmzfhkfg`), senza eventi in corso, con il ripristino pronto.
6. Prove su Production: da anonimo (chiave pubblica letta dal sito) e, se servono, con uno **studente temporaneo** creato sul sito ed eliminato subito dopo da admin.
7. Aggiornare [database.md](database.md), [problemi-noti.md](problemi-noti.md) e questo file.

Note pratiche:
- L'utente crea i file di credenziali di prova (`.env.test.local` per Development, `.env.prod-test.local` per Production) nella cartella principale: attenzione a **spazi finali nel nome** (è successo due volte). Il file di Production va cancellato dopo le prove.
- Una query delle impronte uguale tra Dev e Prod si ottiene anche eseguendola due volte sullo stesso progetto: confermare il progetto con un dato che differisce (conteggi).

### Query delle impronte (sola lettura)

Usare la versione **estesa** (con permessi): categorie colonne, policy, funzioni, trigger (`pg_get_triggerdef`), vincoli, rls_attiva, viste, bucket, permessi_tabelle (`relacl`), permessi_colonne (`attacl`), permessi_funzioni (`proacl`). Risultato al 18/11/2026 dopo la Fase 1, identico su Dev e Prod:

| categoria | impronta |
|---|---|
| funzioni | `1dda48fb8212c5c26088be7f7a79c2a0` |
| permessi_colonne | `9042c1b119f6323fa25fff2b82cb696b` |
| permessi_funzioni | `1e46ab34b0ec7bf458dc0c83c1ba495b` |
| permessi_tabelle | `c9656c552961d1208864d9b790894ba8` |
| policy | `1c4d7465d30eadaf96bbe7488293e6a3` |
| trigger | `6c5cc412e89e11bfdc00d78e4d4ae2c3` |
| colonne / vincoli / viste / bucket / rls_attiva | invariati rispetto a prima della Fase 1 |

### Script di prova

- `scripts/sicurezza/prova-fase1.mjs` — 15 prove (A, B, C). Development: `node scripts/sicurezza/prova-fase1.mjs "$PWD" dev`. Production: scaricare prima il bundle del sito (`curl` di `https://jumpindeploy.vercel.app/` → file `/assets/*.js`) e lanciare `... "$PWD" prod <bundle.js>`. Si ferma se l'ambiente è sbagliato o se l'account non è uno studente normale; rimette a posto i dati.
- `scripts/sicurezza/prova-fase1-storage.mjs` — prove sul bucket `badge-icon` (solo Development).
- Usano solo la chiave pubblica e le credenziali di uno studente di prova, come farebbe un attaccante dal browser.

---

## Fase 1 — Sicurezza ✅ conclusa il 18/11/2026

Script: `supabase/sicurezza_fase1.sql`, `sicurezza_fase1_storage.sql` (script di ripristino cancellati il 10/12/2026), `sicurezza_fase1_password_aziende.sql` (irreversibile).

| # | Problema | Correzione |
|---|---|---|
| A | Uno studente poteva impostarsi `is_admin = true` (dimostrato su Development) | Permessi di modifica per colonna su `profiles` + trigger `profiles_proteggi_is_admin` |
| B | Uno studente poteva accettarsi da solo l'iscrizione | Policy separate: legge le proprie, crea solo `in_attesa`, annulla se non `rifiutata`; nessuna modifica |
| C | Funzioni del portale aziende eseguibili da anonimi: dati di tutti gli studenti leggibili da chiunque; tabelle del portale con `USING (true)` | Esecuzione revocata (anche da `PUBLIC`); tabelle solo admin; `notify_profile_completed` solo per sé. **Portale `/azienda` disattivato** (Q27) |
| D | Bucket `badge-icon` scrivibile da chiunque | Lettura pubblica, scrittura solo admin |
| E | Password delle aziende (in chiaro) leggibili dagli studenti | Svuotate (2 in Production), irreversibile (Q29) |

Verifiche in Production: impronte = backup prima di iniziare; verifica SQL ok; prove da anonimo ok; impronte estese = Development; 15/15 prove con studente temporaneo (poi eliminato); app controllata da admin. Nessun admin estraneo trovato.

Azioni consigliate all'utente, fuori dal codice:
- controllare in Supabase Production → Logs → API se ci sono state chiamate anonime a `get_all_talent_profiles` / `get_suggested_profiles` prima della chiusura (dati di minorenni: eventualmente coinvolgere il responsabile privacy);
- avvisare le 2 aziende se potrebbero aver riutilizzato altrove la password del portale.

---

## Fase 2 — Regole del glossario (database) — ✅ applicata il 19/11/2026 (salvo voci 2–3 rinviate e 10b al merge)

| # | Regola | Origine | Note |
|---|---|---|---|
| 0 | Creare una tantum le iscrizioni accettate per i **12 studenti di "Start-up Weekend"** in Production (avevano solo scansioni: allora le iscrizioni non esistevano). Da fare **prima** della voce 1 | Q24 | ✅ **Applicata in Production il 19/11/2026** (`fase2_voce0_iscrizioni_storiche.sql`, verifica: 12 righe `accettata`). Decisioni del 19/11: "Jumper next level" era una prova (esclusa); esclusi un account del personale e un account di prova; inclusi anche i 2 studenti con sole uscite. Nessun attestato collegato all'evento (Q25); nessuna notifica generata |
| 1 | Scansione accettata solo con Iscrizione accettata e nei giorni dell'evento (ora italiana) | Q4, Q17 | ✅ **Applicata su Dev e Prod il 19/11/2026** (`fase2_voce1_scansione_valida.sql`, prove `scripts/sicurezza/prova-fase2-voce1.mjs` 8/8). Blocca anche `scanned_at` inventato. Scansioni ripetute permesse |
| 2 | Badge automatico: conta solo le Partecipazioni completate | Q5 | ⏸ **RINVIATA** (decisione del 19/11/2026): per ora i badge si assegnano **solo a mano**. Script pronto e **non applicato**: `fase2_voce2_badge_automatico.sql` (+ ripristino, prova `scripts/sicurezza/prova-fase2-voce2.sql`). Vedi da-definire.md, "Badge automatico" |
| 3 | Le stesse funzioni usano l'ora italiana | Q7 | ⏸ Rinviata con la voce 2 (già inclusa nello stesso script) |
| 4 | Un'iscrizione si accetta o si crea solo se ci sono posti liberi; nessun limite se `max_partecipanti` è vuoto | Q9, Q16 | ✅ **Applicata su Dev e Prod il 19/11/2026** (`fase2_voce4_posti.sql`, trigger `iscrizioni_controlla_posti`; prova `scripts/sicurezza/prova-fase2-voce4.sql` 11/11). Sicura anche con due admin contemporanei |
| 5 | Nessuna nuova Iscrizione dopo la scadenza (`scadenza_candidature`, tipo `date`) | Q10 | Ora italiana. Decisioni del 19/11: ci si iscrive fino al giorno **prima** della scadenza (scadenza 30/11 → ultimo giorno 29/11); **senza scadenza** fino al giorno prima dell'inizio dell'evento. ✅ **Applicata su Dev e Prod il 19/11/2026** (`fase2_voce5_6_iscrizioni_date.sql`, prova `prova-fase2-voce5-6.mjs` 12/12). **5-bis** (09/12, da `/code-review`): con una scadenza dopo l'inizio le iscrizioni chiudono comunque il giorno prima dell'inizio (decisione dell'utente) — `fase2_voce5bis_scadenza_entro_inizio.sql` ✅ **applicata su Dev e Prod il 09/12/2026** (in Prod per errore prima che su Dev: nessun evento coinvolto, verificato), prova 13/13 su Dev |
| 6 | Lo studente annulla solo un'iscrizione in attesa o accettata, **prima dell'inizio** dell'evento | Q15 | ✅ **Applicata su Dev e Prod il 19/11/2026** insieme alla voce 5 (si annulla fino al giorno prima di `event_date`) |
| 7 | Materiali visibili solo con Iscrizione accettata | Q19 | ✅ **Applicata su Dev e Prod il 19/11/2026** (`fase2_voce7_8_9_materiali_bozze.sql`, prova `prova-fase2-voce7-8-9.mjs` 10/10) |
| 8 | File dei materiali in uno spazio privato con link temporanei | Q19 | ✅ **Spazio privato `materiali` creato su Dev e Prod il 19/11/2026** con le sue regole; manca il **codice** (vedi modifiche all'interfaccia) |
| 9 | Studenti vedono solo eventi pubblicati | Q22 | ✅ **Applicata su Dev e Prod il 19/11/2026** |
| 10 | Conteggio posti tramite funzione che restituisce solo il numero | Q28 | In due tempi: **10a** `fase2_voce10a_conteggio_posti.sql` crea `posti_accettati()` ✅ **applicata su Dev e Prod il 19/11/2026**; il codice di `EsperienzePage` e `HomeDashboard` deve usarla al posto della lettura di `iscrizioni_eventi`; **10b** `fase2_voce10b_togli_lettura_accettate.sql` toglie la vecchia policy **solo dopo** che il nuovo codice è online. ✅ **10b applicata su Development il 09/12/2026** (verificato: lo studente non legge più le iscrizioni altrui, posti contati giusti nell'app). ✅ **In Production** dopo il merge su `main` (vedi "Stato all'11/12") |

Dati di Production rilevanti (18/11/2026): 4 eventi, 0 iscrizioni, 54 scansioni, 13 partecipazioni completate (tutte senza iscrizione), 27 studenti. Development: 38 iscrizioni di prova.

## Bug trovati durante l'analisi

- ✅ **Corretti il 19/11/2026 su Dev e Prod** (`bug_profilo_admin_elimina_account.sql`): modifica del profilo studente da admin (policy `profiles_update_admin`) ed eliminazione dell'account da parte dello studente (RPC `delete_user`).

## Modifiche all'interfaccia (codice) — ✅ fatte (blocco C online dall'11/12/2026)

- ✅ **Errori del DB gestiti** (19/11): scansione rifiutata (`IMieiPage`), accettazione oltre i posti senza notifica sbagliata (`AdminEventi`, `AdminCandidature`, via `lib/iscrizioni.ts`), iscrizione chiusa/posti esauriti e annullamento non più possibile (`EsperienzePage`, `HomeDashboard`)
- ✅ **Materiali (voci 7–8)** (19/11): file nel bucket privato `materiali` con link temporanei (`lib/materiali.ts`). Da fare: provare con un file vero; nascondere la sezione Materiali agli studenti non accettati (blocco grafico)
- ✅ **Conteggio posti (voce 10)** (19/11): `EsperienzePage` e `HomeDashboard` usano `posti_accettati()`; resta la 10b al merge
- **Posti esauriti e chiusura delle iscrizioni, anche graficamente** (richiesta dell'utente del 19/11/2026): da progettare insieme. Dopo la voce 4 il DB rifiuta iscrizioni e accettazioni oltre i posti, ma l'app non controlla l'errore: in `AdminEventi` e `AdminCandidature` l'iscrizione risulta "accettata" e parte la notifica allo studente; in `EsperienzePage`/`HomeDashboard` l'iscrizione rifiutata non mostra nulla. `AdminEventi` non controlla nemmeno i posti prima di accettare (singola e "accetta tutti"). **Scadenza delle iscrizioni**: lo studente oggi non la vede mai (`scadenza_candidature` si imposta solo in `AdminEventi`); dopo la voce 5 va mostrato "Iscrizioni aperte fino al …" / "Iscrizioni chiuse" e gestito l'errore del DB. **Annullamento**: dopo la voce 6 il DB rifiuta l'annullamento dal giorno di inizio, ma `EsperienzePage.handleCancel` non controlla l'errore e toglie comunque l'iscrizione dalla schermata (ricompare ricaricando): il pulsante "Annulla" va nascosto dall'inizio dell'evento. **Pulsante "Inquadra QR"** (`IMieiPage`): oggi compare per ogni Iscrizione accettata a evento non concluso, anche giorni prima dell'inizio; va mostrato solo nei giorni dell'evento (il DB rifiuta comunque, con messaggio)
- ✅ Assegnazione **automatica** dei badge nascosta (19/11, costante `ASSEGNAZIONE_AUTOMATICA_ATTIVA` in `AssegnazioneBadge`)
- ✅ (19/11) Sezione admin "Candidature" → "Iscrizioni e candidature"; per gli eventi "iscrizioni", per le offerte di lavoro resta "candidature" (Q2)
- ✅ (19/11) Tolti "Link a form esterna" e riquadro quiz/survey dagli eventi; "Partecipa" crea sempre l'Iscrizione (Q13). Il form esterno delle offerte di lavoro resta
- ✅ (19/11) Tolta la scelta della "visibilità" degli eventi (Q23)
- ✅ (19/11) Pulsante "Rimuovi" sulle iscrizioni accettate → `rifiutata` (Q14). Dal 10/12 sostituito da "Cambia stato" (accettate e rifiutate: si può anche riaccettare o rimettere in attesa); notifiche "è passata da X a Y" quando l'admin cambia una decisione già presa
- ✅ (19/11) Tolto il campo password delle aziende da `AggiungiAzienda` e `AziendaModal` (Q29)

## Decisioni del grilling (riferimento rapido)

Q1 nome ufficiale **Evento** ("Esperienza" solo etichetta) · Q2 **Iscrizione** per eventi, **Candidatura** per offerte di lavoro · Q3 Partecipazione completata = un ingresso + un'uscita in tutto l'evento (provvisoria, vedi da-definire) · Q4 vale solo con Iscrizione accettata · Q5 badge automatico solo su Partecipazioni completate · Q6 Attestato (non "certificato"); anche l'assegnazione manuale vale solo a evento concluso · Q7 Evento concluso dal giorno dopo l'ultimo giorno, ora italiana · Q9 posti mai superati · Q10 nessuna iscrizione dopo la scadenza · Q11 **Scansione** · Q12 Offerta di lavoro / Azienda / Azienda partner ("Job" solo etichetta) · Q13 form esterno tolto · Q14 rimozione = rifiutata · Q15 annullamento solo in attesa/accettata e prima dell'inizio · Q16 a posti esauriti non ci si iscrive (lista d'attesa in da-definire) · Q17 scansione valida solo nei giorni dell'evento · Q18/Q19 Materiali solo agli accettati · Q20 questioni aperte in da-definire.md · Q21 QR fotografato = limite noto (QR dinamico in futuro) · Q22 bozze visibili solo all'admin · Q23 visibilità tolta (sezione pubblica in da-definire) · Q24 iscrizioni storiche per i 13 studenti · Q25 evento storico senza attestato · Q26 prima la sicurezza · Q27 portale aziende disattivato · Q28 conteggio posti senza nomi · Q29 password aziende svuotate · Q30 verifiche in Production con impronte + studente temporaneo.

Nessuna decisione ha richiesto un ADR.
