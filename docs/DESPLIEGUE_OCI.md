# Despliegue en Oracle Cloud Infrastructure (OCI)

GuÃ­a para publicar el catÃ¡logo en una instancia Ubuntu con Nginx, PM2 y MongoDB.

## 1. Crear la instancia

1. Ubuntu 22.04 o 24.04, forma `VM.Standard.E2.1.Micro` (capa gratuita) o superior.
2. Descarga la llave SSH privada.
3. En la **Security List / NSG** abre:
   - `22/tcp` solo desde tu IP.
   - `80/tcp` desde `0.0.0.0/0`.
4. ConÃ©ctate:

```bash
ssh -i llave.key ubuntu@IP_PUBLICA
```

## 2. Instalar dependencias

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx curl

# Node.js LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

# MongoDB Community 8.0
curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | \
  sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-8.0.gpg
echo "deb [ signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl enable --now mongod
sudo systemctl status mongod --no-pager
```

> En Ubuntu 22.04 usa `jammy` en lugar de `noble` en la lÃ­nea del repositorio.

## 3. Clonar el proyecto

```bash
sudo mkdir -p /var/www && sudo chown -R $USER:$USER /var/www
cd /var/www
git clone -b main https://github.com/jonathangmtz05/catalogo-proveedores-escolares.git catalogo-proveedores
cd catalogo-proveedores
```

## 4. Configurar el backend

```bash
cd backend
cp .env.example .env
nano .env
```

Valores de producciÃ³n:

```env
NODE_ENV=production
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/proveedores_escolares
JWT_SECRET=<clave_larga_distinta_a_la_local>
JWT_EXPIRES_IN=1d
CORS_ORIGIN=https://TU_DOMINIO  # o http://IP_PUBLICA temporal
SEED_ADMIN_PASSWORD=<contrasena_admin>
SEED_USER_PASSWORD=<contrasena_usuario>
```

Genera la clave con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Instala y siembra:

```bash
npm ci --omit=dev
npm run seed
```

Arranca con PM2:

```bash
cd /var/www/catalogo-proveedores
mkdir -p backend/logs
pm2 start ecosystem.config.cjs --update-env
pm2 save
pm2 startup
# ejecuta el comando que imprima pm2 startup
```

Verifica:

```bash
curl http://127.0.0.1:4000/api/health
```

Debe responder `200` con `"db":"connected"`.

## 5. Compilar el frontend

```bash
cd /var/www/catalogo-proveedores/frontend
cp ../deploy/.env.frontend.production.example .env.production
# Ajustar VITE_API_URL=/api (recomendado con Nginx)
npm ci
npm run build
```

El resultado queda en `frontend/dist`.

## 6. Configurar Nginx

```bash
sudo nano /etc/nginx/sites-available/catalogo-proveedores
```

```nginx
server {
    listen 80;
    server_name _;

    root /var/www/catalogo-proveedores/frontend/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Activa el sitio:

```bash
sudo ln -s /etc/nginx/sites-available/catalogo-proveedores /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

Abre `http://IP_PUBLICA` en el navegador.

## 7. Actualizar una nueva versiÃ³n

```bash
cd /var/www/catalogo-proveedores
git pull
cd backend && npm ci --omit=dev
pm2 restart api-proveedores
cd ../frontend && npm ci && npm run build
sudo systemctl reload nginx
```

## 8. Comprobaciones finales

- [ ] `curl http://IP_PUBLICA/api/health` responde `200`.
- [ ] La SPA carga en `http://IP_PUBLICA`.
- [ ] Recargar una ruta como `/proveedores` no da 404.
- [ ] Login, alta, ediciÃ³n y eliminaciÃ³n funcionan desde incÃ³gnito.
- [ ] Usuario normal recibe `403` al intentar borrar por API.
- [ ] `pm2 status` muestra `api-proveedores` en `online`.
- [ ] `sudo systemctl status mongod` y `nginx` estÃ¡n activos.
- [ ] Tras reiniciar la instancia, todo vuelve a arrancar solo.

## 9. Problemas comunes

| SÃ­ntoma | SoluciÃ³n |
| --- | --- |
| `502 Bad Gateway` en `/api` | `pm2 status` y `pm2 logs api-proveedores` |
| `404` al recargar una ruta | Falta `try_files $uri /index.html;` |
| Health `503` | `sudo systemctl start mongod` y reinicia la API |
| CORS bloqueado | Ajusta `CORS_ORIGIN` a `http://IP_PUBLICA` y reinicia PM2 |
| Cambios no visibles | Recompila el frontend y recarga Nginx |
| No conecta por SSH | Revisa la Security List y la llave usada |


