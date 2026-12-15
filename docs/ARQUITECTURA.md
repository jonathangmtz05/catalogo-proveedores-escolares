# Arquitectura

## Visión general

Aplicación MERN monorepo para publicar y consultar proveedores escolares de la
Comarca Lagunera.

```mermaid
flowchart LR
  U[Usuario / Escuela] -->|HTTPS| FE[Frontend React + Vite]
  FE -->|JSON /api| API[Backend Express 5]
  API -->|Mongoose| DB[(MongoDB)]
  API --> DOCS[/Swagger UI /api/docs/]
  API --> HEALTH[/GET /api/health/]
```

## Capas del backend

```mermaid
flowchart TB
  R[Rutas] --> M[Middlewares\nZod / auth / rate limit]
  M --> C[Controladores\nHTTP req-res]
  C --> S[Servicios\nreglas de negocio y consultas]
  S --> MO[Modelos Mongoose]
  MO --> DB[(MongoDB)]
```

- **Rutas** (`backend/src/routes/`): definen endpoints y encadenan middlewares.
- **Middlewares** (`backend/src/middleware/`): validan entrada con Zod, autentican
  JWT, aplican rate limit y manejan errores.
- **Controladores** (`backend/src/controllers/`): traducen HTTP a llamadas de
  servicio y formatean la respuesta `{ success, data }`.
- **Servicios** (`backend/src/services/`): contienen la lógica de consulta y
  escritura; los listados usan `.lean()` y proyecciones.
- **Modelos** (`backend/src/models/`): esquemas, índices y hooks de Mongoose.

## Flujo de datos (listado de proveedores)

```mermaid
sequenceDiagram
  participant B as Navegador
  participant F as Frontend
  participant A as API Express
  participant V as Zod
  participant S as proveedoresService
  participant M as MongoDB

  B->>F: Escribe búsqueda / elige filtros
  F->>A: GET /api/proveedores?q=&municipio=&page=&limit=
  A->>V: validarQuery(filtrosSchema)
  V-->>A: req.consulta normalizada
  A->>S: listarProveedores(req.consulta)
  S->>M: countDocuments(filtro) + find(filtro).select().lean()
  M-->>S: total + documentos
  S-->>A: { count,total,page,limit,pages,data }
  A-->>F: 200 { success:true, ... }
  F-->>B: Tarjetas + paginación
```

## Catálogos compartidos

`shared/catalogo.js` es la fuente única de:

- `GIROS`, `MUNICIPIOS`, `ROLES`
- `EMAIL_REGEX`, `TELEFONO_REGEX`
- `ORDENES_PROVEEDORES`, `PASSWORD_MIN`, `PASSWORD_MAX`

El backend lo importa por ruta relativa; el frontend lo consume mediante el alias
`@shared` configurado en Vite.

## Datos y índices

Colección `proveedores`:

- `{ municipio: 1, giro: 1 }` — filtros por zona y giro.
- `{ creadoPor: 1 }` — “Mis proveedores”.
- `{ createdAt: -1 }` — orden por recientes.
- Único `{ nombreEmpresa: 1, municipio: 1 }` con colación `es` (case-insensitive).
- Texto `{ nombreEmpresa, descripcion, nombreContacto }` (español) para apoyo a búsquedas.

## Seguridad

- Helmet, CORS por lista de orígenes, body limit `10kb`.
- Rate limit global y estricto en auth.
- Zod en body/query; rechazo de claves peligrosas (`$`, `.`, `__proto__`).
- JWT con `issuer`/`audience` y revocación por cambio de contraseña.
- Contraseñas con bcrypt (12 rondas).

## Observabilidad

- `pino-http` registra cada request con `x-request-id`.
- `/api/health` reporta estado de MongoDB.
- `/api/docs` expone OpenAPI 3.1 + Swagger UI (deshabilitado en producción salvo `EXPOSE_DOCS=true`).

## Operación local

- `npm run dev:api` / `npm run dev:web`
- `npm run seed` (`--base`, `--demo`, `--reset`)
- `npm run backup` / `npm run restore -- --from <carpeta> [--drop]`
