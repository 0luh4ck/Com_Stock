#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
set -a
. ./.env
set +a
mkdir -p backups
target="backups/stock-$(date -u +%Y%m%dT%H%M%SZ).dump"
if ! docker exec stock-postgres pg_dump -U "$POSTGRES_USER" -d stock -Fc > "$target"; then
  rm -f "$target"
  echo "Sauvegarde impossible : PostgreSQL est-il démarré (pnpm db:up) ?" >&2
  exit 1
fi
chmod 600 "$target"
echo "$target"
