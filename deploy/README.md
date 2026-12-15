# Despliegue (Etapa 6) - OCI

Archivos versionados para operación en OCI (Ubuntu 24.04 + Node 22 + MongoDB 8 + PM2 + Nginx).

## Archivos

- `ecosystem.config.cjs` — proceso PM2 de la API.
- `deploy/nginx.conf` — Nginx (SPA + proxy `/api`).
- `deploy/.env.production.example` — variables backend (producción).
- `deploy/.env.frontend.production.example` — variable Vite para build.
- `deploy/bootstrap-oci.sh` — bootstrap inicial del servidor (revisar antes).
- `deploy/redeploy.sh` — actualización segura (pull + build + restart).
- `deploy/backup-mongodb.sh` — respaldo `mongodump` con retención.

## 1) Requisitos de infraestructura (OCI)

- VM Ubuntu 24.04 (recomendado) con IP pública.
- Security List / NSG:
  - `22/tcp` solo desde tu IP.
  - `80/tcp` desde `0.0.0.0/0`.
  - `443/tcp` desde `0.0.0.0/0` (para HTTPS).
- Dominio (recomendado) apuntando a la IP pública (`A` record).

> Si aún no hay dominio, se puede usar IP temporal (`http://129.80.48.31`) y migrar a HTTPS después.

## 2) Instalación inicial (servidor)

```bash
# En la VM (Ubuntu)
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx curl ufw ca-certificates gnupg

# Node 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

# MongoDB 8 (Ubuntu 24.04/noble)
curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | \
  sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-8.0.gpg
echo "deb [ signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
sudo apt update && sudo apt install -y mongodb-org
sudo systemctl enable --now mongod
```

Firewall (UFW) — **confirmar SSH antes de habilitar**:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw status
# sudo ufw enable
```

## 3) Clonar y configurar

```bash
sudo mkdir -p /var/www && sudo chown -R $USER:$USER /var/www
cd /var/www
git clone -b main https://github.com/jonathangmtz05/catalogo-proveedores-escolares.git catalogo-proveedores
cd catalogo-proveedores
```

### Backend env

```bash
cp deploy/.env.production.example backend/.env
nano backend/.env
```

Obligatorio en producción:
- `JWT_SECRET` nuevo/largo (no reutilizar local).
- `CORS_ORIGIN` con dominio real (y/o IP temporal).
- `SEED_*` con contraseñas reales (no demo). `SEED_ALLOW_PROD=true` solo para seed inicial controlado.
- `EXPOSE_DOCS=false`.

Generar secreto:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Frontend env (build)

```bash
cp deploy/.env.frontend.production.example frontend/.env.production
# Recomendado detrás de Nginx:
# VITE_API_URL=/api
```

## 4) Instalar, compilar y arrancar

```bash
cd /var/www/catalogo-proveedores/backend
npm ci --omit=dev

# Seed inicial (solo primera vez / entorno controlado)
# Asegura SEED_ALLOW_PROD=true y contraseñas propias en backend/.env
npm run seed

cd /var/www/catalogo-proveedores/frontend
npm ci
npm run build

cd /var/www/catalogo-proveedores
mkdir -p backend/logs
pm2 start ecosystem.config.cjs --update-env
pm2 save
pm2 startup   # ejecutar el comando que imprime
```

Verificación local en VM:

```bash
curl -fsS http://127.0.0.1:4000/api/health
```

## 5) Nginx

```bash
sudo cp /var/www/catalogo-proveedores/deploy/nginx.conf /etc/nginx/sites-available/catalogo-proveedores
sudo nano /etc/nginx/sites-available/catalogo-proveedores   # ajustar server_name y root
sudo ln -sfn /etc/nginx/sites-available/catalogo-proveedores /etc/nginx/sites-enabled/catalogo-proveedores
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

## 6) HTTPS (dominio + Certbot)

Cuando el dominio ya apunte a la IP:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.mx
sudo certbot renew --dry-run
```

Luego actualiza:
- `backend/.env` -> `CORS_ORIGIN=https://tu-dominio.mx`
- `frontend/.env.production` si usas dominio explícito de API (normalmente no hace falta con `/api`)
- recompila frontend y reinicia API:

```bash
cd /var/www/catalogo-proveedores/frontend && npm run build
cd /var/www/catalogo-proveedores && pm2 restart api-proveedores --update-env
```

## 7) Backups diarios + retención (7 días)

Probar manualmente:

```bash
cd /var/www/catalogo-proveedores
chmod +x deploy/backup-mongodb.sh
./deploy/backup-mongodb.sh
```

Cron diario (2:30 AM):

```bash
crontab -e
```

Agregar:

```cron
30 2 * * * cd /var/www/catalogo-proveedores && MONGODB_URI="mongodb://127.0.0.1:27017/proveedores_escolares" BACKUP_DIR="/var/backups/catalogo-proveedores" RETENTION_DAYS=7 ./deploy/backup-mongodb.sh >> /var/log/catalogo-backup.log 2>&1
```

Restauración (prueba en base temporal antes de producción):

```bash
# ejemplo de validación segura
mongorestore --uri="mongodb://127.0.0.1:27017/proveedores_restore_test" --drop /ruta/al/backup/<timestamp>/proveedores_escolares
```

## 8) Rotación de logs

PM2:

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 14
pm2 set pm2-logrotate:compress true
pm2 set pm2-logrotate:workerInterval 30
```

Nginx usa `logrotate` del sistema (normalmente ya configurado en Ubuntu). Verificar:

```bash
ls /etc/logrotate.d/nginx
sudo logrotate -d /etc/logrotate.d/nginx
```

## 9) Monitoreo y operación

- Monitoreo externo: crear check HTTP en UptimeRobot (o similar) a `https://tu-dominio.mx/api/health` (o IP temporal).
- Reinicio de instancia: validar que `mongod`, `nginx` y `pm2` (startup) levantan solos.

Comprobaciones:

```bash
pm2 status
sudo systemctl status mongod --no-pager
sudo systemctl status nginx --no-pager
curl -i http://127.0.0.1:4000/api/health
curl -i http://127.0.0.1/api/health
```

Prueba de reinicio (ventana controlada):

```bash
sudo reboot
# al volver
pm2 status
curl -fsS http://127.0.0.1:4000/api/health
```

## 10) Actualización (redeploy)

```bash
cd /var/www/catalogo-proveedores
chmod +x deploy/redeploy.sh
./deploy/redeploy.sh
```

## Checklist de aceptación (Etapa 6)

- [ ] `https://dominio/api/health` responde `200`
- [ ] Recargar `/proveedores` no da `404`
- [ ] Login/alta/edición/eliminación funcionan en producción
- [ ] CORS apunta al dominio real
- [ ] JWT_SECRET es nuevo y largo
- [ ] Seed ejecutado con contraseñas propias (no demo)
- [ ] Backup diario + restore probado
- [ ] `pm2-logrotate` y logrotate Nginx activos
- [ ] Monitoreo externo configurado
- [ ] Reinicio completo de instancia probado
