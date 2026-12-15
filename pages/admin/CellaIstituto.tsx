import React from 'react';
import { nomeTipoStudente } from '../../lib/pubblico';

/**
 * Contenuto della colonna "Istituto" nelle tabelle admin: scuola o università,
 * e sotto il tipo di studente (e il corso di laurea, se richiesto).
 */
export const CellaIstituto: React.FC<{
  profilo: { school?: string | null; tipo_studente?: string | null; corso_laurea?: string | null } | null | undefined;
  conCorso?: boolean;
}> = ({ profilo, conCorso = false }) => {
  if (!profilo) return <span className="text-sm text-gray-500">—</span>;
  const tipo = nomeTipoStudente(profilo.tipo_studente);
  const dettaglio = [tipo, conCorso ? profilo.corso_laurea : null].filter(Boolean).join(' · ');
  return (
    <div className="min-w-0">
      <p className="text-sm text-gray-500">{profilo.school || '—'}</p>
      {dettaglio && <p className="text-[11px] text-gray-400 mt-0.5">{dettaglio}</p>}
    </div>
  );
};
