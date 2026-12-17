#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
set -a
. ./.env
set +a
file="${1:-}"
database="${2:-stock}"
if [ -z "$file" ] || [ ! -f "$file" ]; then
  echo "Usage : pnpm db:restore <fichier.dump> [base] [--yes]" >&2
  exit 1
fi
if [ "${3:-}" != "--yes" ]; then
  read -r -p "Remplacer le contenu de la base « $database » par $file ? (oui/non) " answer
  [ "$answer" = "oui" ] || { echo "Annulé." >&2; exit 1; }
fi
docker exec stock-postgres psql -U "$POSTGRES_USER" -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$database'" | grep -q 1 \
  || docker exec stock-postgres createdb -U "$POSTGRES_USER" "$database"
docker exec -i stock-postgres pg_restore -U "$POSTGRES_USER" -d "$database" --clean --if-exists --no-owner < "$file"
echo "Base « $database » restaurée depuis $file"
