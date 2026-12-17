import React from 'react';
import { GraduationCap, School, Users } from 'lucide-react';
import { ApertoA, etichettaPubblico } from '../lib/pubblico';

/** Etichetta "a chi è aperta" un'Esperienza: catalogo, dettaglio, Home e lista eventi admin. */
export const EtichettaPubblico: React.FC<{ apertoA: ApertoA; className?: string }> = ({ apertoA, className = '' }) => {
  const Icona = apertoA === 'universita' ? GraduationCap : apertoA === 'superiori' ? School : Users;
  const colori = apertoA === 'universita'
    ? 'bg-sky-50 text-sky-600 border-sky-100'
    : apertoA === 'superiori'
      ? 'bg-violet-50 text-violet-600 border-violet-100'
      : 'bg-gray-50 text-gray-500 border-gray-100';
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${colori} ${className}`}>
      <Icona size={11} className="shrink-0" />
      {etichettaPubblico(apertoA)}
    </span>
  );
};
