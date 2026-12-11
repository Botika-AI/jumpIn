#!/bin/bash
# Blocca il commit se le righe AGGIUNTE contengono un indirizzo email vero.
# Motivo: il repository è pubblico e qui sono finite per errore le email
# di studenti (11/12/2026). Negli script usare gli id dei profili, non le email.
#
# Passano gli indirizzi finti degli esempi (example.com, test.it, azienda.it, ...),
# i mittenti automatici noreply@...
# e i nomi di file tipo icona@2x.png.
# Per saltare il controllo in un commit: git commit --no-verify

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0

EMAIL_RE='[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}'
# Domini finti o tecnici ammessi
ALLOW_RE='@((.+\.)?(example|esempio)\.(com|org|net|it)|(.+\.)?(test|azienda|email|dominio)\.(it|com)|users\.noreply\.github\.com|.+\.iam\.gserviceaccount\.com)$'
# Estensioni di file (es. logo@2x.png), non domini
FILE_RE='\.(png|jpe?g|gif|svg|webp|ico|js|mjs|ts|tsx|css|json|md|html)$'

TROVATE="$(git diff --cached -U0 --no-color -- . ':!package-lock.json' ':!**/node_modules/**' 2>/dev/null | awk '
  /^\+\+\+ / { f = substr($0, 7); next }
  /^@@ /     { split($3, a, ","); n = substr(a[1], 2) + 0; next }
  /^\+/      { print f ":" n ":" substr($0, 2); n++ }
' | while IFS= read -r riga; do
  pos="${riga%%:*}"; resto="${riga#*:}"; num="${resto%%:*}"; testo="${resto#*:}"
  printf '%s\n' "$testo" | grep -oE "$EMAIL_RE" | while IFS= read -r email; do
    printf '%s\n' "$email" | grep -qiE "$ALLOW_RE" && continue
    printf '%s\n' "$email" | grep -qiE "$FILE_RE" && continue
    # Mittenti automatici (es. noreply@jumpin.work): non sono dati personali
    printf '%s\n' "$email" | grep -qiE '^no-?reply@' && continue
    # Nel messaggio la email è mascherata (es. m***i@example.com). Niente apostrofi
    # nei commenti dentro $( ): la bash 3.2 di macOS li legge come virgolette.
    nascosta="$(printf '%s' "$email" | sed -E 's/^(.)[^@]*(.)@/\1***\2@/')"
    echo "    $pos:$num  $nascosta"
  done
done)"

[ -z "$TROVATE" ] && exit 0

{
  echo ""
  echo "⚠️  Commit bloccato: trovati indirizzi email nelle righe aggiunte."
  echo "   Il repository è pubblico: niente dati personali nei file (usa gli id)."
  echo ""
  printf '%s\n' "$TROVATE"
  echo ""
  echo "Se è un indirizzo finto, usa @example.com."
  echo "Se sei sicuro che vada bene così: git commit --no-verify"
  echo ""
} >&2
exit 1
