# Catálogo de Proveedores Escolares — Comarca Lagunera

Proyecto 18 del curso **Desarrollo Web Fullstack I**. Aplicación MERN para buscar,
filtrar y administrar proveedores escolares de Torreón, Gómez Palacio, Lerdo y
Matamoros.

## Estado del proyecto

| Fase | Alcance | Estado |
| --- | --- | --- |
| 1 | Repositorio, backend base, conexión MongoDB, SPA y navegación | ✅ Implementada y verificada |
| 2 | CRUD, filtros, listado y ficha de detalle | ✅ Implementada y verificada |
| 3 | JWT, roles, login/registro y alta de proveedores | ✅ Implementada y verificada |
| 4 | Seed, edición, documentación de API y despliegue OCI | ⏳ Pendiente |
| 5 | README final, auditoría y ensayo de demo | ⏳ Pendiente |

## Estructura

```text
catalogo-proveedores-escolares/
├── backend/
│   ├── src/
│   │   ├── config/          # Variables de entorno y conexión a MongoDB
│   │   ├── controllers/     # Lógica de cada recurso
│   │   ├── middleware/      # Autenticación y manejo central de errores
│   │   ├── models/          # Esquemas de Mongoose
│   │   ├── routes/          # Routers de Express
│   │   ├── app.js           # Configuración de Express
│   │   └── server.js        # Arranque y cierre ordenado
│   ├── .env.example
│   └── package.json         # ES Modules ("type": "module")
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/api.js  # Cliente HTTP centralizado
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── PLAN_TECNICO.md            # Decisiones y contrato técnico
│   └── PLAN_DE_PROGRAMACION.md    # Pasos detallados por fase
└── README.md
```

## Requisitos

- Node.js 20 LTS o superior
- MongoDB Community Server escuchando en `127.0.0.1:27017`
- Git

## Ejecución local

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

La SPA queda en `http://localhost:5173`. El pie de página muestra el estado de la
API y de MongoDB en tiempo real.

## Variables de entorno

### Backend

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `NODE_ENV` | `development` | Entorno de ejecución |
| `PORT` | `4000` | Puerto de la API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/proveedores_escolares` | Base de datos local |
| `JWT_SECRET` | cadena aleatoria larga | Firma de tokens |
| `JWT_EXPIRES_IN` | `1d` | Vigencia del token |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Orígenes permitidos (separados por coma) |

### Frontend

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000/api` | URL base de la API |

> Los archivos `.env` reales están excluidos de Git. Solo se versionan los
> `.env.example`.

## Endpoints disponibles

| Método | Ruta | Autenticación | Descripción |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Estado de la API y de MongoDB |
| POST | `/api/auth/register` | No | Crea una cuenta y devuelve token JWT |
| POST | `/api/auth/login` | No | Inicia sesión y devuelve token JWT |
| GET | `/api/auth/me` | Bearer | Datos del usuario autenticado |
| GET | `/api/proveedores` | No | Lista con filtros `municipio`, `giro` y `q` |
| GET | `/api/proveedores/:id` | No | Ficha de un proveedor |
| POST | `/api/proveedores` | Bearer | Alta de proveedor |
| PUT | `/api/proveedores/:id` | Bearer | Edición de proveedor |
| DELETE | `/api/proveedores/:id` | Bearer + admin | Elimina un proveedor |

La edición desde la interfaz y el seed de datos se completan en la Fase 4.

## Equipo

| Integrante | Rol |
| --- | --- |
| _(pendiente)_ | Backend, seguridad e infraestructura OCI |
| _(pendiente)_ | Frontend, UX e integración de datos |

## Scripts

### Backend

- `npm run dev`: servidor con recarga automática (nodemon)
- `npm start`: servidor en modo normal
- `npm run seed`: datos iniciales (se implementa en la Fase 4)

### Frontend

- `npm run dev`: servidor de desarrollo Vite
- `npm run build`: compilación de producción en `dist/`
- `npm run preview`: previsualización del build
- `npm run lint`: análisis estático con Oxlint
