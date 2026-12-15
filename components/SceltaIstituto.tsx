import React from 'react';
import { RIMINI_SCHOOLS, UNIVERSITA } from '../constants';
import { SchoolOption, TipoStudente } from '../types';

/**
 * Scelta dell'istituto (scuola o università) secondo il tipo di studente:
 * menu con l'elenco del tipo + "Altro" con testo libero.
 * Usato dal profilo studente (PercorsoStudio) e dalla scheda studente admin (StudenteModal).
 * Quando il tipo cambia, chi lo usa deve svuotare la scelta: l'istituto dell'altro tipo non vale più.
 */

export const opzioniIstituto = (tipo: TipoStudente): SchoolOption[] =>
  tipo === 'universita' ? UNIVERSITA : RIMINI_SCHOOLS;

/** Divide il valore salvato (profiles.school) in voce dell'elenco oppure "altro" + testo libero. */
export function scomponiIstituto(tipo: TipoStudente, school: string | null | undefined): { scelta: string; altro: string } {
  if (!school) return { scelta: '', altro: '' };
  const inElenco = opzioniIstituto(tipo).some(o => o.value === school && o.value !== 'altro');
  return inElenco ? { scelta: school, altro: '' } : { scelta: 'altro', altro: school };
}

/** Valore da salvare in profiles.school ('' se non scelto). */
export function componiIstituto(scelta: string, altro: string): string {
  return (scelta === 'altro' ? altro : scelta).trim();
}

export const SceltaIstituto: React.FC<{
  tipo: TipoStudente;
  scelta: string;
  altro: string;
  onScelta: (v: string) => void;
  onAltro: (v: string) => void;
  inputClass: string;
}> = ({ tipo, scelta, altro, onScelta, onAltro, inputClass }) => {
  const uni = tipo === 'universita';
  return (
    <div className="space-y-2">
      <select value={scelta} onChange={e => onScelta(e.target.value)} className={inputClass}>
        <option value="" disabled>{uni ? "Seleziona l'università" : 'Seleziona la scuola'}</option>
        {opzioniIstituto(tipo).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {scelta === 'altro' && (
        <input value={altro} onChange={e => onAltro(e.target.value)}
          placeholder={uni ? 'Es. Università di Padova' : 'Nome della scuola'} className={inputClass} />
      )}
    </div>
  );
};
