import React from 'react';
import { ChevronRight } from 'lucide-react';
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
  /** Campi obbligatori nel form (registrazione: il browser blocca l'invio se vuoti). */
  required?: boolean;
  /** Menu senza freccia di sistema, con la freccina arancione (stile della registrazione). */
  conFreccia?: boolean;
}> = ({ tipo, scelta, altro, onScelta, onAltro, inputClass, required = false, conFreccia = false }) => {
  const uni = tipo === 'universita';
  const select = (
    <select value={scelta} onChange={e => onScelta(e.target.value)} required={required}
      className={conFreccia
        ? `${inputClass} appearance-none cursor-pointer pr-10 ${scelta ? '' : 'text-gray-400'}`
        : inputClass}>
      <option value="" disabled className="bg-white">{uni ? "Seleziona l'università" : 'Seleziona la scuola'}</option>
      {opzioniIstituto(tipo).map(o => <option key={o.value} value={o.value} className="bg-white text-gray-900">{o.label}</option>)}
    </select>
  );
  return (
    <div className="space-y-2">
      {conFreccia ? (
        <div className="relative">
          {select}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-orange-400">
            <ChevronRight size={16} className="rotate-90" />
          </div>
        </div>
      ) : select}
      {scelta === 'altro' && (
        <input value={altro} onChange={e => onAltro(e.target.value)} required={required}
          placeholder={uni ? 'Es. Università di Padova' : 'Nome della scuola'} className={inputClass} />
      )}
    </div>
  );
};
