import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { StatoIscrizione } from '../../lib/iscrizioni';

/**
 * Finestra "Cambia stato dell'iscrizione" (admin), usata da AdminCandidature
 * e da AdminEventi. Il salvataggio e le notifiche li fa chi la apre (onSalva);
 * se l'Evento è pieno il database rifiuta l'accettazione e la pagina mostra l'errore.
 */
const OPZIONI: { stato: StatoIscrizione; titolo: string; colore: string }[] = [
  { stato: 'accettata', titolo: 'Accettata', colore: 'bg-green-500' },
  { stato: 'in_attesa', titolo: 'In attesa', colore: 'bg-orange-400' },
  { stato: 'rifiutata', titolo: 'Rifiutata', colore: 'bg-red-500' },
];

function spiegazione(stato: StatoIscrizione, attuale: StatoIscrizione): string {
  if (stato === 'accettata') return 'Lo studente partecipa. Riceve la notifica "Iscrizione accettata".';
  if (stato === 'rifiutata') {
    return attuale === 'accettata'
      ? 'Lo studente non partecipa più e il posto si libera. Riceve la notifica "Iscrizione rifiutata".'
      : 'Lo studente non partecipa. Riceve la notifica "Iscrizione rifiutata".';
  }
  return attuale === 'accettata'
    ? 'Torna da valutare e il posto si libera. Riceve la notifica "Iscrizione in attesa".'
    : 'Torna da valutare. Riceve la notifica "Iscrizione in attesa".';
}

export const CambiaStatoIscrizione: React.FC<{
  nomeStudente: string;
  nomeEvento: string;
  statoAttuale: StatoIscrizione;
  /** Evento pieno: "Accettata" non è selezionabile (il DB rifiuterebbe comunque). */
  postiEsauriti: boolean;
  onSalva: (nuovo: StatoIscrizione) => Promise<void>;
  onClose: () => void;
}> = ({ nomeStudente, nomeEvento, statoAttuale, postiEsauriti, onSalva, onClose }) => {
  const [scelto, setScelto] = useState<StatoIscrizione | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  // Gli errori "previsti" (es. posti esauriti) li mostra la pagina; qui solo gli imprevisti
  // (es. connessione caduta), così la finestra non resta bloccata su "Salvataggio…".
  const salva = async () => {
    if (!scelto) return;
    setSalvando(true);
    setErrore(null);
    try {
      await onSalva(scelto);
      onClose();
    } catch (e) {
      console.error('Cambia stato iscrizione:', e);
      setErrore('Salvataggio non riuscito: controlla la connessione e riprova.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-6" onClick={onClose}>
      <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-bold font-montserrat text-base text-[#1F2430]">Cambia stato dell'iscrizione</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">{nomeStudente} · {nomeEvento}</p>

        <div className="space-y-2 mb-5">
          {OPZIONI.map(o => {
            const attuale = o.stato === statoAttuale;
            const pieno = o.stato === 'accettata' && postiEsauriti && !attuale;
            const bloccato = attuale || pieno;
            const selezionato = o.stato === scelto;
            return (
              <button key={o.stato} type="button" disabled={bloccato} onClick={() => setScelto(o.stato)}
                className={`w-full text-left p-4 rounded-2xl border-2 flex items-start gap-3 transition-colors ${
                  bloccato ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                  : selezionato ? 'border-[#F0813C] bg-orange-50'
                  : 'border-gray-200 hover:border-gray-300'}`}>
                <span className={`w-3 h-3 rounded-full mt-1 shrink-0 ${o.colore}`} />
                <span>
                  <span className="block text-sm font-bold text-[#1F2430]">
                    {o.titolo}{attuale && <span className="font-normal text-gray-400"> (stato attuale)</span>}
                  </span>
                  <span className="block text-xs text-gray-500 mt-0.5">
                    {attuale ? 'Stato attuale dell\'iscrizione.'
                      : pieno ? 'Posti esauriti: per accettarlo libera prima un posto.'
                      : spiegazione(o.stato, statoAttuale)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {errore && (
          <p className="text-sm text-red-600 bg-red-50 rounded-2xl px-3 py-2.5 mb-4">{errore}</p>
        )}

        <div className="flex gap-3">
          <button onClick={salva} disabled={!scelto || salvando}
            className="flex-1 py-3 rounded-2xl text-white font-bold text-sm disabled:opacity-40 transition-opacity"
            style={{ background: '#F0813C' }}>
            {salvando ? 'Salvataggio…' : 'Salva'}
          </button>
          <button onClick={onClose}
            className="flex-1 py-3 rounded-2xl border-2 border-gray-200 font-bold text-sm text-gray-600">
            Annulla
          </button>
        </div>
      </div>
    </div>
  );
};
