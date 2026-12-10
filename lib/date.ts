/**
 * Date in ora italiana, come le confronta il database
 * (`(now() AT TIME ZONE 'Europe/Rome')::date`).
 *
 * Le date degli Eventi (`event_date`, `event_end`) sono giorni senza ora
 * ("AAAA-MM-GG"): vanno confrontate come testo con `oggiInItalia()`,
 * MAI con `new Date('AAAA-MM-GG')`, che le legge come mezzanotte UTC
 * (01:00 o 02:00 in Italia).
 */

/** Oggi in Italia, come "AAAA-MM-GG". */
export function oggiInItalia(): string {
  const parti = new Intl.DateTimeFormat('en', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const v = (tipo: string) => parti.find(p => p.type === tipo)!.value;
  return `${v('year')}-${v('month')}-${v('day')}`;
}

/**
 * Stato dell'Evento rispetto a oggi in Italia: concluso dal giorno dopo
 * l'ultimo giorno (`event_end`, o `event_date` se manca).
 */
export function statoEvento(ev: { event_date: string; event_end?: string | null }): 'futuro' | 'in_corso' | 'concluso' {
  const oggi = oggiInItalia();
  const inizio = ev.event_date.slice(0, 10);
  const fine = (ev.event_end ?? ev.event_date).slice(0, 10);
  if (oggi < inizio) return 'futuro';
  if (oggi > fine) return 'concluso';
  return 'in_corso';
}

/**
 * Iscrizioni a un Evento, con la stessa regola del database (policy
 * iscrizioni_insert_own): aperte fino al giorno PRIMA della scadenza, o del
 * giorno di inizio se arriva prima (o se la scadenza manca).
 */
export function statoIscrizioni(ev: { event_date: string; scadenza_candidature?: string | null }): {
  aperte: boolean;
  /** Ultimo giorno in cui ci si può iscrivere, "AAAA-MM-GG". */
  ultimoGiorno: string;
  /** Testo per lo studente: "Iscrizioni aperte fino al 9 dic" / "Iscrizioni chiuse". */
  etichetta: string;
} {
  const inizio = ev.event_date.slice(0, 10);
  const scadenza = ev.scadenza_candidature?.slice(0, 10);
  const limite = scadenza && scadenza < inizio ? scadenza : inizio;
  const aperte = oggiInItalia() < limite;

  const [a, m, g] = limite.split('-').map(Number);
  const giornoPrima = new Date(Date.UTC(a, m - 1, g - 1));
  const ultimoGiorno = giornoPrima.toISOString().slice(0, 10);
  const breve = giornoPrima.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  return {
    aperte,
    ultimoGiorno,
    etichetta: aperte ? `Iscrizioni aperte fino al ${breve}` : 'Iscrizioni chiuse',
  };
}
