// lib/csv.ts
// Export CSV dell'area admin. Ogni valore è tra virgolette (testi liberi come il corso
// di laurea possono contenere virgole) e il file inizia con il BOM, così Excel legge
// correttamente le lettere accentate.

type Cella = string | number | null | undefined;

const cella = (v: Cella) => `"${String(v ?? '').replace(/"/g, '""')}"`;

/** Crea e scarica un file CSV: la prima riga è l'intestazione. */
export function scaricaCsv(nomeFile: string, righe: Cella[][]): void {
  const testo = righe.map(r => r.map(cella).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + testo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeFile;
  // Il link va nella pagina e si libera solo dopo: alcuni browser avviano il download
  // in un secondo momento e con il link già liberato salverebbero un file vuoto.
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
