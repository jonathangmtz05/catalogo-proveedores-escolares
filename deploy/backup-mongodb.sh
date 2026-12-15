#!/usr/bin/env bash
# Backup diario de MongoDB (mongodump) con retención.
# Uso:
#   ./deploy/backup-mongodb.sh
#   MONGODB_URI="mongodb://127.0.0.1:27017/proveedores_escolares" BACKUP_DIR=/var/backups/catalogo ./deploy/backup-mongodb.sh
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

MONGODB_URI="${MONGODB_URI:-}"
if [[ -z "$MONGODB_URI" && -f "$REPO_DIR/backend/.env" ]]; then
  MONGODB_URI="$(grep -E '^MONGODB_URI=' "$REPO_DIR/backend/.env" | tail -n1 | cut -d= -f2- | tr -d '"' | tr -d "'")"
fi
MONGODB_URI="${MONGODB_URI:-mongodb://127.0.0.1:27017/proveedores_escolares}"

BACKUP_DIR="${BACKUP_DIR:-$REPO_DIR/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
STAMP="$(date +%Y%m%d-%H%M%S)"
DEST="$BACKUP_DIR/$STAMP"

mkdir -p "$BACKUP_DIR"
echo "[backup] destino: $DEST"
mongodump --uri="$MONGODB_URI" --out="$DEST" --gzip

# Retención: borra respaldos más viejos que N días.
find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -mtime +"$RETENTION_DAYS" -print -exec rm -rf {} +

echo "[backup] ok: $DEST"
echo "[backup] retención: ${RETENTION_DAYS} días"
