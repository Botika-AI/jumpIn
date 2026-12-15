// lib/pubblico.ts
// A chi è aperta un'Esperienza (colonna events.aperto_a) e chi può iscriversi.
// Unico punto con valori ed etichette: usato da admin (form e lista eventi),
// catalogo Esperienze e Home dello studente.
//
// Nessuna regola nel DB sull'iscrizione: il blocco "Riservata a…" è solo
// nell'interfaccia, l'admin approva comunque ogni Iscrizione (decisione del 15/12/2026).

import { TipoStudente } from '../types';

export type ApertoA = 'tutti' | TipoStudente;

export const OPZIONI_APERTO_A: { value: ApertoA; label: string }[] = [
  { value: 'tutti',      label: 'Tutti (superiori e università)' },
  { value: 'superiori',  label: 'Solo superiori' },
  { value: 'universita', label: 'Solo università' },
];

/** Valore letto dal DB → ApertoA. Un valore mancante o sconosciuto vale 'tutti' (default della colonna). */
export function leggiApertoA(valore: string | null | undefined): ApertoA {
  return valore === 'superiori' || valore === 'universita' ? valore : 'tutti';
}

/** Tipo dello studente letto dal profilo. Un valore mancante vale 'superiori' (default della colonna). */
export function leggiTipoStudente(valore: string | null | undefined): TipoStudente {
  return valore === 'universita' ? 'universita' : 'superiori';
}

/** Etichetta breve del pubblico, mostrata su card, dettaglio e lista admin. */
export function etichettaPubblico(apertoA: ApertoA): string {
  if (apertoA === 'superiori') return 'Solo superiori';
  if (apertoA === 'universita') return 'Solo università';
  return 'Superiori e università';
}

/** Testo del pulsante disattivato quando l'Esperienza non è rivolta al tipo dello studente. */
export function testoRiservata(apertoA: ApertoA): string {
  return apertoA === 'universita' ? "Riservata all'università" : 'Riservata alle superiori';
}

/** True se uno studente di questo tipo può iscriversi all'Esperienza. */
export function apertaAlTipo(apertoA: ApertoA, tipo: TipoStudente): boolean {
  return apertoA === 'tutti' || apertoA === tipo;
}

/**
 * Filtri del catalogo: l'Esperienza si vede se il suo pubblico è tra i filtri attivi.
 * Quelle aperte a tutti si vedono se almeno un filtro è attivo.
 */
export function visibileConFiltri(apertoA: ApertoA, filtriAttivi: ReadonlySet<TipoStudente>): boolean {
  return apertoA === 'tutti' ? filtriAttivi.size > 0 : filtriAttivi.has(apertoA);
}

/**
 * Nome del tipo di studente per l'area admin e gli export.
 * Vuoto se il valore manca: nel DB la colonna è sempre valorizzata, quindi
 * un valore mancante vuol dire "non letto dalla query" e non va indovinato.
 */
export function nomeTipoStudente(valore: string | null | undefined): string {
  if (valore === 'universita') return 'Università';
  if (valore === 'superiori') return 'Superiori';
  return '';
}

/** Intestazioni e valori delle colonne dello studente negli export CSV admin. */
export const COLONNE_STUDENTE_CSV = ['Tipo', 'Istituto', 'Corso di laurea'];

export function valoriStudenteCsv(p: {
  tipo_studente?: string | null;
  school?: string | null;
  corso_laurea?: string | null;
} | null | undefined): string[] {
  if (!p) return ['', '', ''];
  return [nomeTipoStudente(p.tipo_studente), p.school ?? '', p.corso_laurea ?? ''];
}
