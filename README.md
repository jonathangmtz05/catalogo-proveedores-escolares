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
| 4 | Seed, edición, documentación de API y despliegue OCI | 🟡 Local completa; despliegue OCI pendiente |
| 5 | README final, auditoría y ensayo de demo | ⏳ Pendiente |
| Mejora 0 | Higiene: formato, scripts raíz, licencia y acentos | ✅ Completada |
| Mejora 1 | Producto: búsqueda, paginación, orden, autoría, toasts y skeletons | ✅ Completada (perfil y panel admin opcionales pendientes) |
| Mejora 2 | Seguridad: Zod, JWT con issuer/audience, seed protegido y auditoría | ✅ Completada |
| Mejora 3 | Pruebas: backend, componentes y E2E con Playwright + CI | ✅ Completada |
| Mejora 4 | UX/UI: sistema de diseño, accesibilidad, menú móvil y metadatos | ✅ Completada |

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
│   ├── tests/               # Pruebas de API (Vitest + Supertest)
│   ├── scripts/             # Utilidades (preparar base E2E)
│   ├── .env.example
│   └── package.json         # ES Modules ("type": "module")
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, tarjetas, diálogos y primitivas visuales
│   │   │   └── ui/          # Button, FormField, Alert, Modal, Pagination…
│   │   ├── context/         # Sesión y toasts
│   │   ├── hooks/           # useAuth, useToast y usePageMeta
│   │   ├── pages/           # Vistas de la SPA
│   │   ├── services/api.js  # Cliente HTTP centralizado
│   │   ├── utils/format.js  # Formatos Intl y enlaces tel:/WhatsApp
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/               # Pruebas de componentes (Vitest + RTL)
│   ├── e2e/                 # Flujos E2E (Playwright)
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── PLAN_TECNICO.md            # Decisiones y contrato técnico
│   ├── PLAN_DE_PROGRAMACION.md    # Pasos detallados por fase
│   ├── PLAN_MEJORA_PROFESIONAL.md # Hoja de ruta para elevar la calidad
│   ├── DESPLIEGUE_OCI.md          # Guía de publicación en OCI
│   └── api.http                   # Colección de peticiones de la API
├── .editorconfig                  # Reglas comunes de editor
├── .nvmrc                         # Versión recomendada de Node
├── .prettierrc.json               # Formato compartido
├── CONTRIBUTING.md                # Ramas, commits y calidad
├── CHANGELOG.md                   # Historial de cambios
├── LICENSE                        # MIT
├── package.json                   # Atajos para ambos proyectos
└── README.md
```

## Requisitos

- Node.js 22 LTS o superior (ver `.nvmrc`; los `package.json` exigen `>=22.12`)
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

### 3. Datos de demostración

Con MongoDB encendido, ejecuta una vez (es idempotente, se puede repetir sin
duplicar registros):

```bash
cd backend
npm run seed
```

Crea 10 proveedores y dos cuentas de prueba:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| admin | `admin@lalaguna.mx` | `Admin12345` |
| usuario | `usuario@lalaguna.mx` | `Usuario12345` |

> Son credenciales de demostración. Cámbialas antes de publicar el proyecto
> usando las variables `SEED_ADMIN_PASSWORD` y `SEED_USER_PASSWORD`.

## Variables de entorno

### Backend

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `NODE_ENV` | `development` | Entorno de ejecución |
| `PORT` | `4000` | Puerto de la API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/proveedores_escolares` | Base de datos local |
| `JWT_SECRET` | cadena aleatoria larga | Firma de tokens |
| `JWT_EXPIRES_IN` | `1d` | Vigencia del token |
| `JWT_ISSUER` | `catalogo-proveedores-escolares` | Emisor del token (opcional) |
| `JWT_AUDIENCE` | `catalogo-proveedores-escolares-web` | Audiencia del token (opcional) |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Orígenes permitidos (separados por coma) |
| `SEED_ADMIN_EMAIL` | `admin@lalaguna.mx` | Correo del admin creado por el seed (opcional) |
| `SEED_ADMIN_PASSWORD` | `Admin12345` | Contraseña del admin del seed (opcional) |
| `SEED_USER_EMAIL` | `usuario@lalaguna.mx` | Correo del usuario creado por el seed (opcional) |
| `SEED_USER_PASSWORD` | `Usuario12345` | Contraseña del usuario del seed (opcional) |
| `SEED_ALLOW_PROD` | `false` | Permite el seed en producción con contraseñas propias de 12+ caracteres |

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
| PUT | `/api/auth/password` | Bearer | Cambia la contraseña e invalida las sesiones anteriores |
| GET | `/api/proveedores` | No | Lista con `municipio`, `giro`, `q`, `sort` (`nombre`, `-nombre`, `recientes`, `antiguos`), `page` y `limit` (máx. 50) |
| GET | `/api/proveedores/mios` | Bearer | Proveedores creados por el usuario autenticado (mismos parámetros) |
| GET | `/api/proveedores/:id` | No | Ficha de un proveedor |
| POST | `/api/proveedores` | Bearer | Alta de proveedor |
| PUT | `/api/proveedores/:id` | Bearer (autor o admin) | Edición de proveedor |
| DELETE | `/api/proveedores/:id` | Bearer + admin | Elimina un proveedor |

La colección de ejemplo con todas las peticiones está en `docs/api.http`
(compatible con la extensión REST Client de VS Code). La guía de publicación en
Oracle Cloud Infrastructure está en `docs/DESPLIEGUE_OCI.md`.

## Equipo

| Integrante | Rol |
| --- | --- |
| _(pendiente)_ | Backend, seguridad e infraestructura OCI |
| _(pendiente)_ | Frontend, UX e integración de datos |

## Scripts

### Raíz del repositorio

- `npm run dev:api`: inicia el backend con recarga automática
- `npm run dev:web`: inicia el frontend con Vite
- `npm run seed`: crea los datos de demostración
- `npm run lint`: ejecuta Oxlint en backend y frontend
- `npm run format`: aplica Prettier en ambos proyectos
- `npm run format:check`: verifica el formato sin modificar archivos
- `npm run build`: compila el frontend para producción
- `npm test`: pruebas de backend y de componentes del frontend
- `npm run test:coverage`: ambas suites con reporte de cobertura
- `npm run test:e2e`: flujos E2E con Playwright

### Backend

- `npm run dev`: servidor con recarga automática (nodemon)
- `npm start`: servidor en modo normal
- `npm run seed`: crea 10 proveedores y 2 usuarios de demostración (idempotente)
- `npm run seed:e2e`: recrea y siembra la base `proveedores_e2e` para Playwright
- `npm run lint`: análisis estático con Oxlint
- `npm run format`: aplica Prettier a `src/`
- `npm run format:check`: verifica el formato
- `npm test`: pruebas automatizadas (Vitest + Supertest, usan la base `proveedores_test`)
- `npm run test:coverage`: pruebas con reporte de cobertura y umbrales

### Frontend

- `npm run dev`: servidor de desarrollo Vite
- `npm run build`: compilación de producción en `dist/`
- `npm run preview`: previsualización del build
- `npm run lint`: análisis estático con Oxlint
- `npm run format`: aplica Prettier a `src/`, `tests/` y `e2e/`
- `npm run format:check`: verifica el formato
- `npm test`: pruebas de componentes (Vitest + React Testing Library)
- `npm run test:coverage`: pruebas con reporte de cobertura
- `npm run test:e2e`: flujos E2E con Playwright (requiere MongoDB local)

### Pruebas E2E

1. Instala el navegador una sola vez: `npx playwright install chromium`.
2. Asegúrate de tener MongoDB en `127.0.0.1:27017`.
3. Ejecuta `npm run test:e2e` dentro de `frontend/`.

Playwright levanta su propia API en el puerto 4100 con la base aislada
`proveedores_e2e`, recrea y siembra los datos antes de cada corrida y sirve Vite
en el puerto 5174. Nada de esto toca la base de desarrollo.

Las convenciones de ramas, commits y calidad están en
[`CONTRIBUTING.md`](./CONTRIBUTING.md).
