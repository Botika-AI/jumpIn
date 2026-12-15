import React, { useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, GraduationCap, School } from 'lucide-react';
import { RIMINI_SCHOOLS, UNIVERSITA } from '../constants';
import { TipoStudente } from '../types';
import { GlassCard } from './GlassCard';

/** Dati raccolti dalla registrazione, passati ad App.tsx per creare l'account. */
export interface DatiRegistrazione {
  tipo: TipoStudente;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  dob: string;
  /** Nome della scuola o dell'università (colonna profiles.school). */
  school: string;
  /** Solo per gli universitari, altrimenti null. */
  corsoLaurea: string | null;
}

interface RegistrazioneProps {
  isLoading: boolean;
  error: string | null;
  onRegistra: (dati: DatiRegistrazione) => void;
  onVaiAlLogin: () => void;
}

const LABEL = 'block text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1';
const INPUT = 'w-full px-4 py-3 rounded-2xl glass-input text-sm';

const NOME_TIPO: Record<TipoStudente, string> = {
  superiori: 'Scuola superiore',
  universita: 'Università',
};

/**
 * Registrazione in due passi: 1) scelta superiori / università; 2) form.
 * "Indietro" torna alla scelta senza perdere i dati inseriti.
 */
export const Registrazione: React.FC<RegistrazioneProps> = ({ isLoading, error, onRegistra, onVaiAlLogin }) => {
  const [tipo, setTipo] = useState<TipoStudente | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dob, setDob] = useState('');
  const [scuola, setScuola] = useState('');
  const [scuolaAltro, setScuolaAltro] = useState('');
  const [universita, setUniversita] = useState('');
  const [universitaAltro, setUniversitaAltro] = useState('');
  const [corsoLaurea, setCorsoLaurea] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [privacyError, setPrivacyError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipo) return;
    if (!privacyAccepted) {
      setPrivacyError(true);
      return;
    }
    const uni = tipo === 'universita';
    const school = uni
      ? (universita === 'altro' ? universitaAltro : universita)
      : (scuola === 'altro' ? scuolaAltro : scuola);
    onRegistra({
      tipo,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      dob,
      school: school.trim(),
      corsoLaurea: uni ? corsoLaurea.trim() : null,
    });
  };

  const linkLogin = (
    <p className="text-center text-sm text-gray-500 font-medium pt-4">
      Hai un account?{' '}
      <button type="button" onClick={onVaiAlLogin}
        className="text-orange-500 font-bold hover:text-orange-600 hover:underline underline-offset-4 transition-all">Effettua l'accesso</button>
    </p>
  );

  // ── Passo 1: scelta del tipo ──────────────────────────────────────────────
  if (!tipo) {
    const scelte: { valore: TipoStudente; titolo: string; descrizione: string; icona: React.ReactNode }[] = [
      { valore: 'superiori', titolo: 'Scuola superiore', descrizione: 'Licei, istituti tecnici e professionali', icona: <School size={24} /> },
      { valore: 'universita', titolo: 'Università', descrizione: 'Qualsiasi ateneo, in Italia o all’estero', icona: <GraduationCap size={24} /> },
    ];
    return (
      <GlassCard>
        <h1 className="text-2xl font-extrabold font-montserrat text-gray-900 text-center mb-1">Sei uno studente di…</h1>
        <p className="text-sm text-gray-500 text-center mb-6">Ti mostreremo le esperienze adatte al tuo percorso.</p>
        <div className="space-y-3">
          {scelte.map(s => (
            <button key={s.valore} type="button" onClick={() => setTipo(s.valore)}
              className="w-full flex items-center gap-4 text-left bg-white/85 border-[1.5px] border-orange-500/15 rounded-[22px] px-4 py-[18px] transition-all hover:border-orange-500 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-3 focus-visible:outline-orange-300">
              <span className="shrink-0 w-12 h-12 rounded-2xl grid place-items-center bg-orange-500/10 text-orange-500">{s.icona}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-[15px] text-gray-900">{s.titolo}</span>
                <span className="block text-xs text-gray-500 mt-0.5">{s.descrizione}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-orange-400" />
            </button>
          ))}
        </div>
        {linkLogin}
      </GlassCard>
    );
  }

  // ── Passo 2: form ─────────────────────────────────────────────────────────
  const uni = tipo === 'universita';
  return (
    <GlassCard>
      <div className="flex items-center justify-between gap-2 mb-5">
        <button type="button" onClick={() => setTipo(null)}
          className="inline-flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-orange-500 py-1.5 pr-2">
          <ChevronLeft size={16} /> Indietro
        </button>
        <span className="text-[11px] font-bold tracking-wide text-orange-500 bg-orange-500/10 px-2.5 py-1.5 rounded-full">
          {NOME_TIPO[tipo]}
        </span>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50/80 border border-red-100 flex items-center gap-3 text-red-600">
          <AlertCircle size={20} className="shrink-0" />
          <p className="text-xs font-bold leading-tight">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={LABEL}>Nome</label>
            <input type="text" required className={INPUT} value={firstName} onChange={e => setFirstName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className={LABEL}>Cognome</label>
            <input type="text" required className={INPUT} value={lastName} onChange={e => setLastName(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className={LABEL}>Email</label>
          <input type="email" required className={INPUT} value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        {uni ? (
          <>
            <SelectIstituto label="Università" segnaposto="Seleziona l'università" opzioni={UNIVERSITA}
              valore={universita} onChange={setUniversita} />
            {universita === 'altro' && (
              <div className="space-y-1.5 animate-in slide-in-from-top-2">
                <label className={LABEL}>Specifica università</label>
                <input type="text" required className={INPUT} placeholder="Es. Università di Padova"
                  value={universitaAltro} onChange={e => setUniversitaAltro(e.target.value)} />
              </div>
            )}
            <div className="space-y-1.5">
              <label className={LABEL}>Corso di laurea</label>
              <input type="text" required className={INPUT} placeholder="Es. Economia del turismo"
                value={corsoLaurea} onChange={e => setCorsoLaurea(e.target.value)} />
            </div>
          </>
        ) : (
          <>
            <SelectIstituto label="Scuola" segnaposto="Seleziona la scuola" opzioni={RIMINI_SCHOOLS}
              valore={scuola} onChange={setScuola} />
            {scuola === 'altro' && (
              <div className="space-y-1.5 animate-in slide-in-from-top-2">
                <label className={LABEL}>Specifica scuola</label>
                <input type="text" required className={INPUT}
                  value={scuolaAltro} onChange={e => setScuolaAltro(e.target.value)} />
              </div>
            )}
          </>
        )}

        <div className="space-y-1.5">
          <label className={LABEL}>Data di nascita</label>
          <input type="date" required className={INPUT} value={dob} onChange={e => setDob(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className={LABEL}>Password</label>
          <input type="password" required minLength={8} className={INPUT} value={password} onChange={e => setPassword(e.target.value)} />
          <p className="text-[11px] text-gray-500 ml-1">Almeno 8 caratteri</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-start gap-3 ml-1">
            <input type="checkbox" id="privacy-register" checked={privacyAccepted}
              onChange={e => { setPrivacyAccepted(e.target.checked); setPrivacyError(false); }}
              className="mt-0.5 w-4 h-4 accent-orange-500 cursor-pointer shrink-0" />
            <label htmlFor="privacy-register" className="text-xs text-gray-500 font-medium leading-relaxed cursor-pointer">
              Ho letto e accetto la{' '}
              <button type="button" onClick={() => window.open('https://www.fattorcomune.com/privacy-policy/', '_blank')}
                className="text-orange-500 font-bold hover:text-orange-600 hover:underline underline-offset-4 transition-all">
                normativa sulla privacy
              </button>
            </label>
          </div>
          {privacyError && (
            <p className="text-xs text-gray-500 font-medium ml-1 animate-in slide-in-from-top-1 duration-200">
              <span className="text-red-500">*</span> Devi accettare la normativa sulla privacy per continuare.
            </p>
          )}
        </div>

        <button type="submit" disabled={isLoading}
          className="w-full py-5 rounded-2xl btn-primary-liquid font-bold mt-6 disabled:opacity-70 transition-all">
          {isLoading ? 'Creazione in corso...' : 'Registrati ora'}
        </button>
        {linkLogin}
      </form>
    </GlassCard>
  );
};

/** Menu a tendina di scuola o università, senza nessuna voce preselezionata. */
const SelectIstituto: React.FC<{
  label: string;
  segnaposto: string;
  opzioni: { value: string; label: string }[];
  valore: string;
  onChange: (v: string) => void;
}> = ({ label, segnaposto, opzioni, valore, onChange }) => (
  <div className="space-y-1.5">
    <label className={LABEL}>{label}</label>
    <div className="relative">
      <select required className={`${INPUT} appearance-none cursor-pointer pr-10 ${valore ? '' : 'text-gray-400'}`}
        value={valore} onChange={e => onChange(e.target.value)}>
        <option value="" disabled className="bg-white">{segnaposto}</option>
        {opzioni.map(o => <option key={o.value} value={o.value} className="bg-white text-gray-900">{o.label}</option>)}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-orange-400">
        <ChevronRight size={16} className="rotate-90" />
      </div>
    </div>
  </div>
);
