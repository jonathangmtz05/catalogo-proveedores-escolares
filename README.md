# CatÃ¡logo de Proveedores Escolares â€” Comarca Lagunera

Proyecto 18 del curso **Desarrollo Web Fullstack I**. AplicaciÃ³n MERN para buscar,
filtrar y administrar proveedores escolares de TorreÃ³n, GÃ³mez Palacio, Lerdo y
Matamoros.

## Estado del proyecto

| Fase | Alcance | Estado |
| --- | --- | --- |
| 1 | Repositorio, backend base, conexiÃ³n MongoDB, SPA y navegaciÃ³n | âœ… Implementada y verificada |
| 2 | CRUD, filtros, listado y ficha de detalle | âœ… Implementada y verificada |
| 3 | JWT, roles, login/registro y alta de proveedores | âœ… Implementada y verificada |
 ✅ Completada (local); despliegue OCI pendiente 
| 5 | README final, auditorÃ­a y ensayo de demo | â³ Pendiente |
| Mejora 0 | Higiene: formato, scripts raÃ­z, licencia y acentos | âœ… Completada |
| Mejora 1 | Producto: bÃºsqueda, paginaciÃ³n, orden, autorÃ­a, toasts y skeletons | âœ… Completada (perfil y panel admin opcionales pendientes) |
| Mejora 2 | Seguridad: Zod, JWT con issuer/audience, seed protegido y auditorÃ­a | âœ… Completada |
| Mejora 3 | Pruebas: backend, componentes y E2E con Playwright + CI | âœ… Completada |
| Mejora 4 | UX/UI: sistema de diseÃ±o, accesibilidad, menÃº mÃ³vil y metadatos | âœ… Completada |

## Estructura

```text
catalogo-proveedores-escolares/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/          # Variables de entorno y conexiÃ³n a MongoDB
â”‚   â”‚   â”œâ”€â”€ controllers/     # Capa HTTP (request/response)
â”‚   â”‚   â”œâ”€â”€ services/        # Reglas de negocio y consultas
â”‚   â”‚   â”œâ”€â”€ docs/            # OpenAPI + Swagger UI (/api/docs)
â”‚   â”‚   â”œâ”€â”€ middleware/      # Auth, validaciÃ³n Zod, rate limit y errores
â”‚   â”‚   â”œâ”€â”€ models/          # Esquemas e Ã­ndices de Mongoose
â”‚   â”‚   â”œâ”€â”€ routes/          # Routers de Express
â”‚   â”‚   â”œâ”€â”€ app.js           # ConfiguraciÃ³n de Express
â”‚   â”‚   â””â”€â”€ server.js        # Arranque y cierre ordenado
â”‚   â”œâ”€â”€ tests/               # Pruebas de API (Vitest + Supertest)
â”‚   â”œâ”€â”€ scripts/             # Seed E2E, backup y restore
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json         # ES Modules ("type": "module")
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/      # Navbar, tarjetas, diÃ¡logos y primitivas visuales
â”‚   â”‚   â”‚   â””â”€â”€ ui/          # Button, FormField, Alert, Modal, Paginationâ€¦
â”‚   â”‚   â”œâ”€â”€ context/         # SesiÃ³n y toasts
â”‚   â”‚   â”œâ”€â”€ hooks/           # useAuth, useToast y usePageMeta
â”‚   â”‚   â”œâ”€â”€ pages/           # Vistas de la SPA
â”‚   â”‚   â”œâ”€â”€ services/api.js  # Cliente HTTP centralizado
â”‚   â”‚   â”œâ”€â”€ utils/format.js  # Formatos Intl y enlaces tel:/WhatsApp
â”‚   â”‚   â”œâ”€â”€ App.jsx
â”‚   â”‚   â””â”€â”€ main.jsx
â”‚   â”œâ”€â”€ tests/               # Pruebas de componentes (Vitest + RTL)
â”‚   â”œâ”€â”€ e2e/                 # Flujos E2E (Playwright)
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ shared/
â”‚   â””â”€â”€ catalogo.js            # CatÃ¡logos/regex compartidos (fuente Ãºnica)
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ PLAN_TECNICO.md            # Decisiones y contrato tÃ©cnico
â”‚   â”œâ”€â”€ PLAN_DE_PROGRAMACION.md    # Pasos detallados por fase
â”‚   â”œâ”€â”€ PLAN_MEJORA_PROFESIONAL.md # Hoja de ruta para elevar la calidad
â”‚   â”œâ”€â”€ DESPLIEGUE_OCI.md          # GuÃ­a de publicaciÃ³n en OCI
â”‚   â””â”€â”€ api.http                   # ColecciÃ³n de peticiones de la API
â”œâ”€â”€ .editorconfig                  # Reglas comunes de editor
â”œâ”€â”€ .nvmrc                         # VersiÃ³n recomendada de Node
â”œâ”€â”€ .prettierrc.json               # Formato compartido
â”œâ”€â”€ CONTRIBUTING.md                # Ramas, commits y calidad
â”œâ”€â”€ CHANGELOG.md                   # Historial de cambios
â”œâ”€â”€ LICENSE                        # MIT
â”œâ”€â”€ package.json                   # Atajos para ambos proyectos
â””â”€â”€ README.md
```

## Requisitos

- Node.js 22 LTS o superior (ver `.nvmrc`; los `package.json` exigen `>=22.12`)
- MongoDB Community Server escuchando en `127.0.0.1:27017`
- Git

## EjecuciÃ³n local

### 1. Backend

```bash
cd backend
cp .env.example .env       # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

La API queda en `http://localhost:4000` y el health check en
`http://localhost:4000/api/health`.

### 2. Frontend

```bash
cd frontend
cp .env.example .env       # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

La SPA queda en `http://localhost:5173`. El pie de pÃ¡gina muestra el estado de la
API y de MongoDB en tiempo real.

### 3. Datos de demostraciÃ³n

Con MongoDB encendido, ejecuta una vez (es idempotente, se puede repetir sin
duplicar registros):

```bash
cd backend
npm run seed
```

Crea 10 proveedores y dos cuentas de prueba:

| Rol | Correo | ContraseÃ±a |
| --- | --- | --- |
| admin | `admin@lalaguna.mx` | `Admin12345` |
| usuario | `usuario@lalaguna.mx` | `Usuario12345` |

> Son credenciales de demostraciÃ³n. CÃ¡mbialas antes de publicar el proyecto
> usando las variables `SEED_ADMIN_PASSWORD` y `SEED_USER_PASSWORD`.

## Variables de entorno

### Despliegue / operación

- deploy/README.md: guía de operación en OCI (Nginx/PM2/HTTPS/backups/logs).
- deploy/redeploy.sh: actualización en servidor (pull + build + restart).
- deploy/backup-mongodb.sh: respaldo mongodump con retención.
### Backend

| Variable | Ejemplo | DescripciÃ³n |
| --- | --- | --- |
| `NODE_ENV` | `development` | Entorno de ejecuciÃ³n |
| `PORT` | `4000` | Puerto de la API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/proveedores_escolares` | Base de datos local |
| `JWT_SECRET` | cadena aleatoria larga | Firma de tokens |
| `JWT_EXPIRES_IN` | `1d` | Vigencia del token |
| `JWT_ISSUER` | `catalogo-proveedores-escolares` | Emisor del token (opcional) |
| `JWT_AUDIENCE` | `catalogo-proveedores-escolares-web` | Audiencia del token (opcional) |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | OrÃ­genes permitidos (separados por coma) |
| `SEED_ADMIN_EMAIL` | `admin@lalaguna.mx` | Correo del admin creado por el seed (opcional) |
| `SEED_ADMIN_PASSWORD` | `Admin12345` | ContraseÃ±a del admin del seed (opcional) |
| `SEED_USER_EMAIL` | `usuario@lalaguna.mx` | Correo del usuario creado por el seed (opcional) |
| `SEED_USER_PASSWORD` | `Usuario12345` | ContraseÃ±a del usuario del seed (opcional) |
| `SEED_ALLOW_PROD` | `false` | Permite el seed en producciÃ³n con contraseÃ±as propias de 12+ caracteres |
| EXPOSE_DOCS | alse | Expone /api/docs en producción (en desarrollo siempre disponible) |

### Frontend

| Variable | Ejemplo | DescripciÃ³n |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000/api` | URL base de la API |

> Los archivos `.env` reales estÃ¡n excluidos de Git. Solo se versionan los
> `.env.example`.

## Endpoints disponibles

| MÃ©todo | Ruta | AutenticaciÃ³n | DescripciÃ³n |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Estado de la API y de MongoDB |
| POST | `/api/auth/register` | No | Crea una cuenta y devuelve token JWT |
| POST | `/api/auth/login` | No | Inicia sesiÃ³n y devuelve token JWT |
| GET | `/api/auth/me` | Bearer | Datos del usuario autenticado |
| PUT | `/api/auth/password` | Bearer | Cambia la contraseÃ±a e invalida las sesiones anteriores |
| GET | `/api/proveedores` | No | Lista con `municipio`, `giro`, `q`, `sort` (`nombre`, `-nombre`, `recientes`, `antiguos`), `page` y `limit` (mÃ¡x. 50) |
| GET | `/api/proveedores/mios` | Bearer | Proveedores creados por el usuario autenticado (mismos parÃ¡metros) |
| GET | `/api/proveedores/:id` | No | Ficha de un proveedor |
| POST | `/api/proveedores` | Bearer | Alta de proveedor |
| PUT | `/api/proveedores/:id` | Bearer (autor o admin) | EdiciÃ³n de proveedor |
| DELETE | `/api/proveedores/:id` | Bearer + admin | Elimina un proveedor |

La colecciÃ³n de ejemplo con todas las peticiones estÃ¡ en `docs/api.http`
(compatible con la extensiÃ³n REST Client de VS Code). La guÃ­a de publicaciÃ³n en
Oracle Cloud Infrastructure estÃ¡ en `docs/DESPLIEGUE_OCI.md`.

## Equipo

| Integrante | Rol |
| --- | --- |
| _(pendiente)_ | Backend, seguridad e infraestructura OCI |
| _(pendiente)_ | Frontend, UX e integraciÃ³n de datos |

## Scripts

### RaÃ­z del repositorio

- `npm run dev:api`: inicia el backend con recarga automÃ¡tica
- `npm run dev:web`: inicia el frontend con Vite
- `npm run seed`: crea los datos de demostraciÃ³n
- `npm run lint`: ejecuta Oxlint en backend y frontend
- `npm run format`: aplica Prettier en ambos proyectos
- `npm run format:check`: verifica el formato sin modificar archivos
- `npm run build`: compila el frontend para producciÃ³n
- `npm test`: pruebas de backend y de componentes del frontend
- `npm run test:coverage`: ambas suites con reporte de cobertura
- `npm run test:e2e`: flujos E2E con Playwright

### Despliegue / operación

- deploy/README.md: guía de operación en OCI (Nginx/PM2/HTTPS/backups/logs).
- deploy/redeploy.sh: actualización en servidor (pull + build + restart).
- deploy/backup-mongodb.sh: respaldo mongodump con retención.
### Backend

- `npm run dev`: servidor con recarga automÃ¡tica (nodemon)
- `npm start`: servidor en modo normal
- `npm run seed`: crea 10 proveedores y 2 usuarios de demostraciÃ³n (idempotente)
- `npm run seed:e2e`: recrea y siembra la base `proveedores_e2e` para Playwright
- `npm run lint`: anÃ¡lisis estÃ¡tico con Oxlint
- `npm run format`: aplica Prettier a `src/`
- `npm run format:check`: verifica el formato
- `npm test`: pruebas automatizadas (Vitest + Supertest, usan la base `proveedores_test`)
- `npm run test:coverage`: pruebas con reporte de cobertura y umbrales

### Frontend

- `npm run dev`: servidor de desarrollo Vite
- `npm run build`: compilaciÃ³n de producciÃ³n en `dist/`
- `npm run preview`: previsualizaciÃ³n del build
- `npm run lint`: anÃ¡lisis estÃ¡tico con Oxlint
- `npm run format`: aplica Prettier a `src/`, `tests/` y `e2e/`
- `npm run format:check`: verifica el formato
- `npm test`: pruebas de componentes (Vitest + React Testing Library)
- `npm run test:coverage`: pruebas con reporte de cobertura
- `npm run test:e2e`: flujos E2E con Playwright (requiere MongoDB local)

### Pruebas E2E

1. Instala el navegador una sola vez: `npx playwright install chromium`.
2. AsegÃºrate de tener MongoDB en `127.0.0.1:27017`.
3. Ejecuta `npm run test:e2e` dentro de `frontend/`.

Playwright levanta su propia API en el puerto 4100 con la base aislada
`proveedores_e2e`, recrea y siembra los datos antes de cada corrida y sirve Vite
en el puerto 5174. Nada de esto toca la base de desarrollo.

Las convenciones de ramas, commits y calidad estÃ¡n en
[`CONTRIBUTING.md`](./CONTRIBUTING.md).``ash
cd backend
npm run seed          # base + demo (por defecto)
# npm run seed:base   # solo usuarios base
# npm run seed:demo   # usuarios + proveedores de ejemplo
# npm run seed:reset  # limpia demo y la vuelve a crear
`

Crea 10 proveedores y dos cuentas de prueba:

| Rol | Correo | ContraseÃ±a |
| --- | --- | --- |
| admin | `admin@lalaguna.mx` | `Admin12345` |
| usuario | `usuario@lalaguna.mx` | `Usuario12345` |

> Son credenciales de demostraciÃ³n. CÃ¡mbialas antes de publicar el proyecto
> usando las variables `SEED_ADMIN_PASSWORD` y `SEED_USER_PASSWORD`.

## Variables de entorno

### Despliegue / operación

- deploy/README.md: guía de operación en OCI (Nginx/PM2/HTTPS/backups/logs).
- deploy/redeploy.sh: actualización en servidor (pull + build + restart).
- deploy/backup-mongodb.sh: respaldo mongodump con retención.
### Backend

| Variable | Ejemplo | DescripciÃ³n |
| --- | --- | --- |
| `NODE_ENV` | `development` | Entorno de ejecuciÃ³n |
| `PORT` | `4000` | Puerto de la API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/proveedores_escolares` | Base de datos local |
| `JWT_SECRET` | cadena aleatoria larga | Firma de tokens |
| `JWT_EXPIRES_IN` | `1d` | Vigencia del token |
| `JWT_ISSUER` | `catalogo-proveedores-escolares` | Emisor del token (opcional) |
| `JWT_AUDIENCE` | `catalogo-proveedores-escolares-web` | Audiencia del token (opcional) |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | OrÃ­genes permitidos (separados por coma) |
| `SEED_ADMIN_EMAIL` | `admin@lalaguna.mx` | Correo del admin creado por el seed (opcional) |
| `SEED_ADMIN_PASSWORD` | `Admin12345` | ContraseÃ±a del admin del seed (opcional) |
| `SEED_USER_EMAIL` | `usuario@lalaguna.mx` | Correo del usuario creado por el seed (opcional) |
| `SEED_USER_PASSWORD` | `Usuario12345` | ContraseÃ±a del usuario del seed (opcional) |
| `SEED_ALLOW_PROD` | `false` | Permite el seed en producciÃ³n con contraseÃ±as propias de 12+ caracteres |

### Frontend

| Variable | Ejemplo | DescripciÃ³n |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000/api` | URL base de la API |

> Los archivos `.env` reales estÃ¡n excluidos de Git. Solo se versionan los
> `.env.example`.

## Endpoints disponibles

| MÃ©todo | Ruta | AutenticaciÃ³n | DescripciÃ³n |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Estado de la API y de MongoDB |
| POST | `/api/auth/register` | No | Crea una cuenta y devuelve token JWT |
| POST | `/api/auth/login` | No | Inicia sesiÃ³n y devuelve token JWT |
| GET | `/api/auth/me` | Bearer | Datos del usuario autenticado |
| PUT | `/api/auth/password` | Bearer | Cambia la contraseÃ±a e invalida las sesiones anteriores |
| GET | `/api/proveedores` | No | Lista con `municipio`, `giro`, `q`, `sort` (`nombre`, `-nombre`, `recientes`, `antiguos`), `page` y `limit` (mÃ¡x. 50) |
| GET | `/api/proveedores/mios` | Bearer | Proveedores creados por el usuario autenticado (mismos parÃ¡metros) |
| GET | `/api/proveedores/:id` | No | Ficha de un proveedor |
| POST | `/api/proveedores` | Bearer | Alta de proveedor |
| PUT | `/api/proveedores/:id` | Bearer (autor o admin) | EdiciÃ³n de proveedor |
| DELETE | `/api/proveedores/:id` | Bearer + admin | Elimina un proveedor |

La colecciÃ³n de ejemplo con todas las peticiones estÃ¡ en `docs/api.http`
(compatible con la extensiÃ³n REST Client de VS Code). La guÃ­a de publicaciÃ³n en
Oracle Cloud Infrastructure estÃ¡ en `docs/DESPLIEGUE_OCI.md`.

## Equipo

| Integrante | Rol |
| --- | --- |
| _(pendiente)_ | Backend, seguridad e infraestructura OCI |
| _(pendiente)_ | Frontend, UX e integraciÃ³n de datos |

## Scripts

### RaÃ­z del repositorio

- `npm run dev:api`: inicia el backend con recarga automÃ¡tica
- `npm run dev:web`: inicia el frontend con Vite
- `npm run seed`: crea los datos de demostraciÃ³n
- `npm run lint`: ejecuta Oxlint en backend y frontend
- `npm run format`: aplica Prettier en ambos proyectos
- `npm run format:check`: verifica el formato sin modificar archivos
- `npm run build`: compila el frontend para producciÃ³n
- `npm test`: pruebas de backend y de componentes del frontend
- `npm run test:coverage`: ambas suites con reporte de cobertura
- `npm run test:e2e`: flujos E2E con Playwright

### Despliegue / operación

- deploy/README.md: guía de operación en OCI (Nginx/PM2/HTTPS/backups/logs).
- deploy/redeploy.sh: actualización en servidor (pull + build + restart).
- deploy/backup-mongodb.sh: respaldo mongodump con retención.
### Backend

- `npm run dev`: servidor con recarga automÃ¡tica (nodemon)
- `npm start`: servidor en modo normal
- `npm run seed`: crea 10 proveedores y 2 usuarios de demostraciÃ³n (idempotente)
- `npm run seed:e2e`: recrea y siembra la base `proveedores_e2e` para Playwright
- `npm run lint`: anÃ¡lisis estÃ¡tico con Oxlint
- `npm run format`: aplica Prettier a `src/`
- `npm run format:check`: verifica el formato
- `npm test`: pruebas automatizadas (Vitest + Supertest, usan la base `proveedores_test`)
- `npm run test:coverage`: pruebas con reporte de cobertura y umbrales

### Frontend

- `npm run dev`: servidor de desarrollo Vite
- `npm run build`: compilaciÃ³n de producciÃ³n en `dist/`
- `npm run preview`: previsualizaciÃ³n del build
- `npm run lint`: anÃ¡lisis estÃ¡tico con Oxlint
- `npm run format`: aplica Prettier a `src/`, `tests/` y `e2e/`
- `npm run format:check`: verifica el formato
- `npm test`: pruebas de componentes (Vitest + React Testing Library)
- `npm run test:coverage`: pruebas con reporte de cobertura
- `npm run test:e2e`: flujos E2E con Playwright (requiere MongoDB local)

### Pruebas E2E

1. Instala el navegador una sola vez: `npx playwright install chromium`.
2. AsegÃºrate de tener MongoDB en `127.0.0.1:27017`.
3. Ejecuta `npm run test:e2e` dentro de `frontend/`.

Playwright levanta su propia API en el puerto 4100 con la base aislada
`proveedores_e2e`, recrea y siembra los datos antes de cada corrida y sirve Vite
en el puerto 5174. Nada de esto toca la base de desarrollo.

Las convenciones de ramas, commits y calidad estÃ¡n en
[`CONTRIBUTING.md`](./CONTRIBUTING.md).


