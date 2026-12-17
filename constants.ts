
import { SchoolOption } from './types';

export const RIMINI_SCHOOLS: SchoolOption[] = [
  { value: 'Liceo Scientifico A. Einstein', label: 'Liceo Scientifico A. Einstein' },
  { value: 'Liceo Classico G. Cesare - M. Valgimigli', label: 'Liceo Classico G. Cesare - M. Valgimigli' },
  { value: 'ITTS O. Belluzzi - L. Da Vinci', label: 'ITTS O. Belluzzi - L. Da Vinci' },
  { value: 'Liceo Artistico Serpieri', label: 'Liceo Artistico Serpieri' },
  { value: 'Istituto Tecnico R. Valturio', label: 'Istituto Tecnico R. Valturio' },
  { value: 'IPSIA L.B. Alberti', label: 'IPSIA L.B. Alberti' },
  { value: 'ISISS P. Gobetti - A. De Gasperi (Morciano)', label: 'ISISS P. Gobetti - A. De Gasperi (Morciano)' },
  { value: 'Liceo A. Volta - F. Fellini', label: 'Liceo A. Volta - F. Fellini' },
  { value: 'Liceo Karis', label: 'Liceo Karis' },
  { value: 'Liceo linguistico ed economico sociale G. Masina', label: 'Liceo linguistico ed economico sociale G. Masina' },
  { value: 'altro', label: 'Altro (Specifica)' },
];

/** Università proposte nella registrazione degli studenti universitari. */
export const UNIVERSITA: SchoolOption[] = [
  { value: 'Università di Bologna', label: 'Università di Bologna' },
  { value: 'Università degli Studi della Repubblica di San Marino', label: 'Università degli Studi della Repubblica di San Marino' },
  { value: 'altro', label: 'Altra università (specifica)' },
];

export const JUMPIN_COLORS = {
  primary: '#f97316',
  secondary: '#fb923c',
  accent: '#fdba74',
};
