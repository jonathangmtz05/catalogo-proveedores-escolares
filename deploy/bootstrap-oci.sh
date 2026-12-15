#!/usr/bin/env bash
# Bootstrap inicial para Ubuntu 24.04 (OCI). Ejecutar como usuario con sudo.
# Revisa el script antes de usarlo en producción.
set -Eeuo pipefail

REPO_URL="${REPO_URL:-https://github.com/jonathangmtz05/catalogo-proveedores-escolares.git}"
BRANCH="${BRANCH:-main}"
APP_DIR="${APP_DIR:-/var/www/catalogo-proveedores}"

echo "[bootstrap] instalando paquetes base"
sudo apt update
sudo apt install -y git nginx curl ufw ca-certificates gnupg

echo "[bootstrap] Node.js 22"
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt install -y nodejs
fi

echo "[bootstrap] PM2"
if ! command -v pm2 >/dev/null 2>&1; then
  sudo npm install -g pm2
fi

echo "[bootstrap] MongoDB 8 (Ubuntu noble)"
if ! command -v mongod >/dev/null 2>&1; then
  curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | \
    sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-8.0.gpg
  echo "deb [ signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" | \
    sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
  sudo apt update
  sudo apt install -y mongodb-org
  sudo systemctl enable --now mongod
fi

echo "[bootstrap] UFW (no habilitar automáticamente si no revisaste SSH)"
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
echo "[bootstrap] Revisa 'sudo ufw status' y habilita con 'sudo ufw enable' cuando confirmes SSH."

echo "[bootstrap] app dir: $APP_DIR"
sudo mkdir -p "$(dirname "$APP_DIR")"
sudo chown -R "$USER":"$USER" "$(dirname "$APP_DIR")"
if [[ ! -d "$APP_DIR/.git" ]]; then
  git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
fi

echo "[bootstrap] siguiente paso: configurar backend/.env, frontend/.env.production y nginx"
echo "  ver deploy/README.md"
