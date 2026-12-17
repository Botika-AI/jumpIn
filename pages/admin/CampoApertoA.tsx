import React from 'react';
import { ApertoA, OPZIONI_APERTO_A } from '../../lib/pubblico';

/** Campo "Aperto a" del form evento (EventoForm in AdminEventi.tsx). */
export const CampoApertoA: React.FC<{
  value: ApertoA;
  onChange: (v: ApertoA) => void;
  labelClass: string;
  inputClass: string;
}> = ({ value, onChange, labelClass, inputClass }) => (
  <div>
    <label className={labelClass}>Aperto a</label>
    <select className={inputClass} value={value} onChange={e => onChange(e.target.value as ApertoA)}>
      {OPZIONI_APERTO_A.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    <p className="text-[11px] text-gray-400 mt-1">
      Gli studenti dell'altro gruppo vedono l'esperienza ma non possono iscriversi.
    </p>
  </div>
);
