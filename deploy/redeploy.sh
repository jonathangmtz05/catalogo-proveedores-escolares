#!/usr/bin/env bash
# Redeploy seguro (OCI). Ejecutar desde el servidor.
# Uso:
#   ./deploy/redeploy.sh
#   BRANCH=main ./deploy/redeploy.sh
set -Eeuo pipefail

BRANCH="${BRANCH:-main}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "$REPO_DIR"
echo "[deploy] repo: $REPO_DIR"
echo "[deploy] branch: $BRANCH"

git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

echo "[deploy] backend deps"
cd "$REPO_DIR/backend"
npm ci --omit=dev

echo "[deploy] frontend build"
cd "$REPO_DIR/frontend"
npm ci
npm run build

echo "[deploy] restart api"
cd "$REPO_DIR"
pm2 startOrRestart ecosystem.config.cjs --update-env
pm2 save

echo "[deploy] reload nginx"
sudo nginx -t
sudo systemctl reload nginx

echo "[deploy] health check"
curl -fsS http://127.0.0.1:4000/api/health || true
echo
echo "[deploy] listo"
