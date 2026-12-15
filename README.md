# Catálogo de Proveedores Escolares — Comarca Lagunera

[![CI](https://github.com/jonathangmtz05/catalogo-proveedores-escolares/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jonathangmtz05/catalogo-proveedores-escolares/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

Proyecto 18 del curso **Desarrollo Web Fullstack I**. Aplicación MERN para buscar, filtrar y administrar proveedores escolares de Torreón, Gómez Palacio, Lerdo y Matamoros.

## Estado

- Etapas 0-6 implementadas en código (base, producto, seguridad, pruebas/CI, UX/UI y arquitectura/datos).
- Etapa 6: entregables de despliegue/operación versionados en `deploy/` (aplicación final en OCI/HTTPS queda como paso de infraestructura).
- Etapa 7: documentación de cierre preparada (README, manuales y guion de demo). Pendientes manuales: capturas/GIF, video, diapositivas y tag `v1.0.0`.

## Funcionalidades

- Catálogo público con búsqueda (`q`), filtros por municipio/giro, orden y paginación.
- Ficha de proveedor con contacto (tel/WhatsApp/correo).
- Registro/login con JWT (roles `usuario` y `admin`).
- Alta de proveedor (usuario autenticado), edición (autor o admin), borrado (solo admin).
- “Mis proveedores” para usuarios autenticados.
- Validación Zod, rate limit, helmet, CORS por lista, logs `pino` + `x-request-id`.
- OpenAPI/Swagger en `/api/docs` (deshabilitado en producción salvo `EXPOSE_DOCS=true`).

## Arquitectura

```text
Frontend (React + Vite)  -->  /api (Express 5)  -->  MongoDB (Mongoose)
          |                         |
          +---- shared/catalogo ----+  (catálogos/regex compartidos)
```

Detalle: [`docs/ARQUITECTURA.md`](./docs/ARQUITECTURA.md)

## Estructura

```text
backend/   API Express (config/controllers/services/models/routes/middleware/docs)
frontend/  SPA React (components/pages/context/hooks/services/utils)
shared/    Catálogos y regex compartidos
deploy/    Nginx, PM2, envs de producción, backup y redeploy
docs/      Planes, API, arquitectura, despliegue y manuales
```

## Requisitos

- Node.js 22 LTS o superior (`.nvmrc`, `>=22.12`)
- MongoDB local en `127.0.0.1:27017`
- Git

## Ejecución local (rápida)

### 1) Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

API: `http://localhost:4000` — Health: `http://localhost:4000/api/health`

### 2) Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Web: `http://localhost:5173`

### 3) Datos demo (idempotente)

```powershell
cd backend
npm run seed          # base + demo
# npm run seed:base   # solo usuarios base
# npm run seed:demo
# npm run seed:reset  # limpia demo y la recrea
```

Credenciales demo (solo desarrollo):

| Rol | Correo | Contraseña |
| --- | --- | --- |
| admin | `admin@lalaguna.mx` | `Admin12345` |
| usuario | `usuario@lalaguna.mx` | `Usuario12345` |

## Variables de entorno

### Backend (`backend/.env`)

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `NODE_ENV` | `development` | Entorno |
| `PORT` | `4000` | Puerto API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/proveedores_escolares` | MongoDB |
| `JWT_SECRET` | cadena larga aleatoria | Firma JWT (obligatoria) |
| `JWT_EXPIRES_IN` | `1d` | Vigencia token |
| `JWT_ISSUER` | `catalogo-proveedores-escolares` | Emisor JWT |
| `JWT_AUDIENCE` | `catalogo-proveedores-escolares-web` | Audiencia JWT |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Orígenes permitidos |
| `SEED_*` | ver `.env.example` | Credenciales seed (cambiar en prod) |
| `SEED_ALLOW_PROD` | `false` | Habilita seed en prod con contraseñas propias |
| `EXPOSE_DOCS` | `false` | Expone `/api/docs` en producción |

### Frontend (`frontend/.env`)

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000/api` | URL base API (en prod detrás de Nginx: `/api`) |

## Endpoints principales

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Estado API/MongoDB |
| GET | `/api/docs` | No | Swagger UI (prod: solo con `EXPOSE_DOCS=true`) |
| POST | `/api/auth/register` | No | Registro |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Bearer | Usuario actual |
| PUT | `/api/auth/password` | Bearer | Cambio de contraseña (invalida tokens previos) |
| GET | `/api/proveedores` | No | Listado (`municipio,giro,q,sort,page,limit`) |
| GET | `/api/proveedores/mios` | Bearer | Mis proveedores |
| GET | `/api/proveedores/:id` | No | Detalle |
| POST | `/api/proveedores` | Bearer | Crear |
| PUT | `/api/proveedores/:id` | Bearer (autor/admin) | Editar |
| DELETE | `/api/proveedores/:id` | Bearer + admin | Eliminar |

Colección REST: [`docs/api.http`](./docs/api.http)

## Scripts

### Raíz
- `npm run dev:api` / `npm run dev:web`
- `npm run lint` / `npm run format` / `npm run format:check`
- `npm run test` / `npm run test:coverage` / `npm run test:e2e`
- `npm run build`

### Backend
- `npm run dev` / `npm start`
- `npm run seed` (`seed:base`, `seed:demo`, `seed:reset`)
- `npm run backup` / `npm run restore -- --from <carpeta> [--drop]`
- `npm run lint` / `npm run test` / `npm run test:coverage`

### Frontend
- `npm run dev` / `npm run build` / `npm run preview`
- `npm run lint` / `npm run test` / `npm run test:e2e`

## Despliegue / operación

- Guía OCI: [`docs/DESPLIEGUE_OCI.md`](./docs/DESPLIEGUE_OCI.md)
- Operación versionada: [`deploy/README.md`](./deploy/README.md)
- Archivos: `ecosystem.config.cjs`, `deploy/nginx.conf`, `deploy/.env.*.example`, `deploy/backup-mongodb.sh`, `deploy/redeploy.sh`

## Documentación

- [`docs/PLAN_TECNICO.md`](./docs/PLAN_TECNICO.md)
- [`docs/PLAN_DE_PROGRAMACION.md`](./docs/PLAN_DE_PROGRAMACION.md)
- [`docs/PLAN_MEJORA_PROFESIONAL.md`](./docs/PLAN_MEJORA_PROFESIONAL.md)
- [`docs/ARQUITECTURA.md`](./docs/ARQUITECTURA.md)
- [`docs/MANUAL_USUARIO.md`](./docs/MANUAL_USUARIO.md)
- [`docs/MANUAL_ADMIN.md`](./docs/MANUAL_ADMIN.md)
- [`docs/DEMO.md`](./docs/DEMO.md)

## Solución de problemas

| Síntoma | Causa común | Solución |
| --- | --- | --- |
| API no inicia | faltan envs | copiar `backend/.env.example` a `.env` y definir `MONGODB_URI`/`JWT_SECRET` |
| `/api/health` en 503 | MongoDB apagado | iniciar servicio MongoDB y revisar `MONGODB_URI` |
| CORS bloqueado | origen no permitido | agregar URL frontend en `CORS_ORIGIN` (sin slash final) y reiniciar API |
| Registro “no guarda” en web publicada | frontend apunta a API equivocada / otra BD | revisar `VITE_API_URL` del build y `MONGODB_URI` del backend desplegado |
| 401 en rutas protegidas | token ausente/expirado | iniciar sesión de nuevo |
| 409 al crear proveedor | duplicado nombre+municipio | cambiar nombre o municipio |
| Cambios frontend no se ven en prod | no se recompiló | `npm run build` y recargar Nginx |

## Equipo

| Integrante | Rol |
| --- | --- |
| _(pendiente)_ | Backend, seguridad e infraestructura OCI |
| _(pendiente)_ | Frontend, UX e integración |

## Licencia

MIT. Ver [`LICENSE`](./LICENSE).

