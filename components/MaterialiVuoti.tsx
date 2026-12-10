import React from 'react';
import { BookOpen } from 'lucide-react';

/**
 * Messaggio della scheda Materiali quando non c'è nulla da mostrare.
 * Il database restituisce i Materiali solo con Iscrizione accettata,
 * quindi il testo dipende dallo stato dell'Iscrizione dello studente.
 */
const TESTI: Record<'accettata' | 'in_attesa' | 'altro', [string, string]> = {
  accettata: ['Nessun materiale disponibile', "I materiali compariranno qui quando l'organizzazione li caricherà."],
  in_attesa: ["Materiali disponibili dopo l'accettazione", 'Potrai vederli quando la tua iscrizione sarà accettata.'],
  altro:     ['Materiali riservati ai partecipanti', 'Sono visibili solo agli studenti con iscrizione accettata.'],
};

export const MaterialiVuoti: React.FC<{ stato: string | null | undefined }> = ({ stato }) => {
  const [titolo, testo] = TESTI[stato === 'accettata' || stato === 'in_attesa' ? stato : 'altro'];
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
      <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
        <BookOpen size={22} className="text-gray-300" />
      </div>
      <p className="font-bold font-montserrat text-gray-700 text-sm">{titolo}</p>
      <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">{testo}</p>
    </div>
  );
};
