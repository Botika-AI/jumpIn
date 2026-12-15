import React, { useState } from 'react';
import { RIMINI_SCHOOLS, UNIVERSITA } from '../constants';
import { SchoolOption, TipoStudente, UserProfile } from '../types';
import { supabase } from '../lib/supabase';

/**
 * Blocco "Percorso di studio" del profilo studente (scheda Account di ProfileSettingsPage):
 * tipo (superiori / università), istituto e, per gli universitari, corso di laurea.
 * Passando alle superiori il corso viene svuotato: il DB lo impone (vincolo profiles_corso_solo_universita).
 */
interface Props {
  user: UserProfile;
  onUserUpdate?: (u: Partial<UserProfile>) => void;
  onEsito: (msg: string, ok?: boolean) => void;
}

const INPUT = 'w-full text-sm px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-orange-300 transition-colors bg-white';
const LABEL = 'text-[10px] font-bold text-gray-400 uppercase tracking-wider';

const opzioniPer = (tipo: TipoStudente): SchoolOption[] => (tipo === 'universita' ? UNIVERSITA : RIMINI_SCHOOLS);

/** Divide il valore salvato in voce dell'elenco oppure "altro" + testo libero. */
const scomponi = (tipo: TipoStudente, school: string | null | undefined) => {
  if (!school) return { scelta: '', altro: '' };
  const inElenco = opzioniPer(tipo).some(o => o.value === school && o.value !== 'altro');
  return inElenco ? { scelta: school, altro: '' } : { scelta: 'altro', altro: school };
};

const Vuoto: React.FC<{ testo: string }> = ({ testo }) => (
  <span className="text-gray-400 italic text-xs font-normal">{testo}</span>
);

export const PercorsoStudio: React.FC<Props> = ({ user, onUserUpdate, onEsito }) => {
  const tipoAttuale: TipoStudente = user.tipo_studente ?? 'superiori';
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tipo, setTipo] = useState<TipoStudente>(tipoAttuale);
  const [scelta, setScelta] = useState('');
  const [altro, setAltro] = useState('');
  const [corso, setCorso] = useState('');

  const apri = () => {
    const s = scomponi(tipoAttuale, user.school);
    setTipo(tipoAttuale);
    setScelta(s.scelta);
    setAltro(s.altro);
    setCorso(user.corso_laurea ?? '');
    setEditing(true);
  };

  const cambiaTipo = (nuovo: TipoStudente) => {
    if (nuovo === tipo) return;
    setTipo(nuovo);
    // L'istituto dell'altro percorso non vale più: si sceglie di nuovo.
    const s = nuovo === tipoAttuale ? scomponi(nuovo, user.school) : { scelta: '', altro: '' };
    setScelta(s.scelta);
    setAltro(s.altro);
  };

  const uni = tipo === 'universita';
  const school = (scelta === 'altro' ? altro : scelta).trim();
  const corsoPulito = corso.trim();
  const completo = school !== '' && (!uni || corsoPulito !== '');

  const salva = async () => {
    if (!completo) return;
    setSaving(true);
    const payload = { tipo_studente: tipo, school, corso_laurea: uni ? corsoPulito : null };
    const { error } = await supabase.from('profiles').update(payload).eq('id', user.id);
    setSaving(false);
    if (error) {
      console.error('salvataggio percorso di studio:', error);
      onEsito('Errore nel salvataggio', false);
      return;
    }
    onUserUpdate?.(payload);
    setEditing(false);
    onEsito('Percorso di studio aggiornato');
  };

  return (
    <div className="px-5 py-4">
      <div className="flex items-center justify-between mb-1">
        <p className={LABEL}>Percorso di studio</p>
        {editing ? (
          <div className="flex items-center gap-3">
            <button onClick={() => setEditing(false)} className="text-[11px] text-gray-400 font-semibold">Annulla</button>
            <button onClick={salva} disabled={saving || !completo}
              className="text-[11px] text-orange-500 font-bold disabled:opacity-50">
              {saving ? 'Salvo...' : 'Salva'}
            </button>
          </div>
        ) : (
          <button onClick={apri} className="text-[11px] text-orange-500 font-bold">Modifica</button>
        )}
      </div>

      {!editing ? (
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-gray-900">
            {user.school || <Vuoto testo="Istituto non inserito" />}
          </p>
          <p className="text-xs text-gray-500">
            {tipoAttuale === 'universita' ? 'Università' : 'Scuola superiore'}
            {tipoAttuale === 'universita' && (
              <> · {user.corso_laurea || <Vuoto testo="corso non inserito" />}</>
            )}
          </p>
        </div>
      ) : (
        <div className="mt-2 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(['superiori', 'universita'] as TipoStudente[]).map(t => (
              <button key={t} type="button" onClick={() => cambiaTipo(t)}
                className={`text-sm font-semibold px-3 py-2 rounded-xl border transition-colors ${
                  tipo === t ? 'border-orange-400 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-500 hover:border-orange-200'
                }`}>
                {t === 'universita' ? 'Università' : 'Scuola superiore'}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <p className={LABEL}>{uni ? 'Università' : 'Scuola'}</p>
            <select value={scelta} onChange={e => setScelta(e.target.value)} className={INPUT}>
              <option value="" disabled>{uni ? "Seleziona l'università" : 'Seleziona la scuola'}</option>
              {opzioniPer(tipo).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {scelta === 'altro' && (
              <input value={altro} onChange={e => setAltro(e.target.value)}
                placeholder={uni ? 'Es. Università di Padova' : 'Nome della scuola'} className={INPUT} />
            )}
          </div>

          {uni && (
            <div className="space-y-1">
              <p className={LABEL}>Corso di laurea</p>
              <input value={corso} onChange={e => setCorso(e.target.value)}
                placeholder="Es. Economia del turismo" className={INPUT} />
            </div>
          )}

          {tipo !== tipoAttuale && (
            <p className="text-[11px] text-gray-500">
              Esperienze, attestati e badge già ottenuti restano nel tuo profilo.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
