# docs/da-definire.md

Questioni aperte e funzioni da progettare: decisioni di prodotto non ancora prese.
- I problemi presenti nel codice vanno in [problemi-noti.md](problemi-noti.md), non qui.
- Quando una questione viene decisa o realizzata, toglila da questo elenco (e aggiorna [GLOSSARY.md](../GLOSSARY.md) se cambia un termine).

---

## Partecipazione completata negli eventi di più giorni

Oggi basta una scansione di ingresso e una di uscita in tutto l'evento, in qualsiasi giorno. Da decidere se negli eventi di più giorni servano ingresso e uscita per ogni giorno, o una percentuale minima di giorni.

## Lista d'attesa

A posti esauriti oggi non ci si può iscrivere. Idea: permettere l'iscrizione "in attesa" anche a evento pieno, fino alla scadenza, così l'admin ha già chi far entrare se rimuove qualcuno.

## Link esterni nei materiali

I materiali possono contenere link che portano fuori dall'app. Da definire come presentarli e che regole seguono.

## Questionario post-evento

Idea: collegare a un evento un questionario (anche esterno) da compilare dopo la partecipazione. Il vecchio campo "Link a form esterna" degli eventi è stato tolto perché bypassava l'iscrizione nell'app.

## QR code dinamico

Un QR che cambia ogni pochi minuti, mostrato su uno schermo all'evento, per impedire la scansione da una foto (vedi [problemi-noti.md](problemi-noti.md), "Validità del QR").

## Sezione pubblica

Oggi l'app è solo per studenti registrati: senza login non si vede nulla. Idea: una sezione pubblica, simile a quella studenti, con eventi dedicati. Il vecchio campo "visibilità" degli eventi (solo studenti / pubblico / sfocato) è stato tolto perché non aveva alcun effetto.

## Badge automatico

Per ora i badge si assegnano solo a mano (decisione del 19/11/2026). In futuro: assegnazione automatica a chi ha almeno N Partecipazioni completate. Regole già decise: contano solo gli Eventi pubblicati e conclusi (ora italiana), con Iscrizione accettata; gli admin sono esclusi. Script pronto e non applicato: `supabase/fase2_voce2_badge_automatico.sql`, con ripristino e prova (`scripts/sicurezza/prova-fase2-voce2.sql`). Per attivarlo: applicarlo su Development, eseguire la prova, poi Production, e rimostrare il pannello automatico in `AssegnazioneBadge`.

## Aggiornamento in tempo reale

Oggi le pagine dello studente mostrano lo stato delle Iscrizioni letto all'apertura: se l'admin accetta o rifiuta, lo studente lo vede riaprendo la pagina (e riceve la notifica). Dopo un tentativo di annullamento non riuscito, `EsperienzePage` rilegge da sola lo stato. Il vecchio ascolto in tempo reale è stato tolto il 09/12/2026 perché Supabase Realtime non è mai stato attivo (publication `supabase_realtime` vuota) e il codice non funzionava. Per introdurlo: aggiungere `iscrizioni_eventi` alla publication su Development e Production (con script e ripristino) e rimettere in `EsperienzePage` l'ascolto con `supabase.channel(...)`, chiudendolo all'uscita dalla pagina (la funzione di chiusura va restituita dall'effetto, non dal `.then`).

## Interessi e obiettivi dell'onboarding

Oggi non servono a nulla di concreto. Gli obiettivi (`profiles.goals`) vengono salvati e non sono più letti da nessuna parte. Gli interessi (`profiles.interests`, solo temi tecnologici) si vedono nel profilo come codici grezzi (es. `ai_ml`), sono modificabili come testo libero e contano per il "profilo completo". Non sono collegati ai tag degli eventi, che usano un vocabolario diverso, e non vengono usati per suggerire esperienze o offerte. Da decidere: un vocabolario unico con i tag degli eventi, l'uso per i suggerimenti, valori adatti anche agli universitari e se gli obiettivi servono ancora (decisione del 15/12/2026: rinviato).

## Attestati per gli studenti universitari

Con l'apertura agli universitari, `{{nome_scuola}}` stamperà il nome dell'università. Da decidere se basta, o se servono testi o modelli diversi per gli universitari (rinviato il 15/12/2026).

## Notifiche anche via email

Oggi le notifiche (iscrizione accettata, badge…) si vedono solo dentro l'app; Resend spedisce solo il recupero password. Inviarle anche per email richiede codice sul server (es. Edge Function). Rinviato il 17/12/2026.

## Notifiche mirate

Oggi le notifiche dell'admin vanno a tutti. Con gli universitari potrebbe servire inviarle a un solo gruppo (superiori o università). Rinviato il 15/12/2026.

## Portale aziende

Il portale `/azienda` è stato disattivato (novembre 2026): le sue funzioni e tabelle esponevano i dati degli studenti a chiunque. Le password delle aziende (`aziende.password_temp`, salvate in chiaro) sono state svuotate e non sono recuperabili. Per riattivarlo serve un login vero (Supabase Auth per le aziende) e policy dedicate alle aziende autenticate.
