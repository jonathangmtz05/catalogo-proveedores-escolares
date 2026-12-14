# Plan técnico mejorado — Catálogo de Proveedores Escolares

Este documento complementa el PDF _Plan de Trabajo Fullstack — Proyecto 18_ y
registra las decisiones técnicas que refuerzan la rúbrica sin cambiar su alcance.

## Mejoras aplicadas al plan original

1. **Health check honesto.** El plan pedía responder siempre
   `{ status: "ok", db: "connected" }`. Ahora `/api/health` consulta
   `mongoose.connection.readyState` y responde `200` solo si MongoDB está
   conectado; si no, responde `503` con `status: "degraded"`.
2. **Validación temprana de variables de entorno.** `src/config/env.js` detiene
   el arranque con un mensaje claro si faltan `MONGODB_URI` o `JWT_SECRET`, en
   lugar de fallar más tarde de forma confusa.
3. **Contrato único de errores.** Todo error sale como
   `{ success: false, message, errors?, stack? }`, incluyendo validaciones de
   Mongoose, IDs inválidos, duplicados y errores de JWT.
4. **CORS por lista blanca.** `CORS_ORIGIN` acepta varios orígenes separados por
   coma, lo que permite desarrollo local y la IP pública de OCI sin cambiar
   código.
5. **Cierre ordenado del servidor.** `SIGINT`, `SIGTERM` y excepciones no
   capturadas cierran HTTP y MongoDB con un timeout de seguridad.
6. **API puede arrancar sin MongoDB.** El servidor queda disponible para
   diagnóstico y el frontend muestra el estado real, en vez de caerse sin
   explicación.
7. **Cliente HTTP centralizado desde el día uno.** `src/services/api.js` ya
   adjunta `Authorization: Bearer` cuando existe token, normaliza errores con
   `ApiError` y usa `VITE_API_URL`.
8. **Frontend con estados reales.** Filtros sincronizados con la URL, estados
   vacío/carga/error preparados y un indicador de salud de la API en el pie de
   página.
9. **Estructura modular verificable.** `config/`, `controllers/`,
   `middleware/`, `models/` y `routes/` quedan separados desde la Fase 1 para
   evitar refactors grandes en la Fase 2.

## Contrato de datos (fuente única de verdad)

| Campo | Tipo | Regla |
| --- | --- | --- |
| `nombreEmpresa` | String | Obligatorio, `trim`, mínimo 3 caracteres |
| `giro` | String enum | Papelería, Uniformes, Mobiliario, Equipo de Cómputo, Cafetería, Mantenimiento |
| `municipio` | String enum | Torreón, Gómez Palacio, Lerdo, Matamoros |
| `nombreContacto` | String | Obligatorio |
| `telefono` | String | Obligatorio, exactamente 10 dígitos |
| `emailContacto` | String | Obligatorio, formato de correo válido |
| `direccion` | String | Obligatorio |
| `descripcion` | String | Opcional |

Los catálogos deben duplicarse en `frontend/src/constants.js` y en el modelo de
Mongoose. Cualquier cambio se hace en ambos lugares.

## Contrato de la API (objetivo)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/api/health` | Público | Salud de API y MongoDB |
| GET | `/api/proveedores?municipio=&giro=&q=` | Público | Listado con filtros |
| GET | `/api/proveedores/:id` | Público | Ficha individual |
| POST | `/api/proveedores` | Usuario autenticado | Alta |
| PUT | `/api/proveedores/:id` | Usuario autenticado | Edición |
| DELETE | `/api/proveedores/:id` | Solo admin | Baja |
| POST | `/api/auth/register` | Público | Registro |
| POST | `/api/auth/login` | Público | Inicio de sesión |
| GET | `/api/auth/me` | Usuario autenticado | Sesión actual |
| PUT | `/api/auth/password` | Usuario autenticado | Cambio de contraseña |

## Decisiones de seguridad

- Contraseñas con `bcryptjs` (nunca en texto plano). Política: 8 a 72
  caracteres, con al menos una letra y un número.
- JWT firmado con un secreto largo y distinto por entorno, con `issuer` y
  `audience`; el backend rechaza tokens emitidos para otro emisor o cliente.
- El rol viaja dentro del token y se vuelve a validar en el backend.
- `passwordChangedAt` invalida los tokens emitidos antes del último cambio de
  contraseña: al cambiarla, las demás sesiones quedan cerradas.
- Validación de entrada con Zod (`backend/src/validation/schemas.js`) en body y
  query string. Los campos desconocidos se descartan y los errores se devuelven
  por campo con el contrato `{ success: false, message, errors }`.
- Middleware `rechazarClavesPeligrosas`: bloquea claves que empiezan con `$`,
  contienen `.` o son `__proto__`/`constructor`/`prototype`, para frenar
  inyección de operadores de MongoDB.
- `helmet` (CSP, `X-Content-Type-Options`, `X-Frame-Options`, sin
  `X-Powered-By`), `compression` y `express-rate-limit` (10 intentos/15 min en
  autenticación, 300 solicitudes/15 min en la API).
- `DELETE` se protege en backend con `protect` + `adminOnly`; la UI solo oculta
  el botón como refuerzo, nunca como única defensa.
- `npm run seed` se bloquea con `NODE_ENV=production` salvo
  `SEED_ALLOW_PROD=true` y contraseñas propias de al menos 12 caracteres.
- `.env` y `node_modules` fuera de Git; `.env.example` sin secretos reales.
- Dependabot revisa semanalmente `backend`, `frontend` y las GitHub Actions;
  `npm audit` se mantiene sin vulnerabilidades conocidas (override de
  `minimatch` a la versión corregida).

### Riesgo conocido: token en `localStorage`

El frontend guarda el JWT en `localStorage` para que la sesión sobreviva al
recargar. Es simple y suficiente para un proyecto escolar, pero **cualquier XSS
puede leer el token**. Mitigaciones actuales y pendientes:

- React escapa el contenido por defecto y el backend valida y normaliza todo lo
  que entra; aun así, ninguna app escapa al 100 % de un XSS.
- El token expira (1 día por defecto) y cambiar la contraseña invalida los
  tokens anteriores.
- **Alternativa de nivel avanzado:** emitir el JWT en una cookie `httpOnly`,
  `Secure` y `SameSite=Strict`, con protección CSRF (token o doble envío) y CORS
  con credenciales. Implica cambiar el flujo de autenticación del frontend y del
  backend; se deja documentado como mejora futura, no como deuda urgente.

## Estrategia de pruebas

| Nivel | Herramienta | Dónde | Qué cubre |
| --- | --- | --- | --- |
| API | Vitest + Supertest + MongoDB real de pruebas | `backend/tests/` | Contrato de errores, auth, permisos, filtros y validaciones |
| Componentes | Vitest + React Testing Library + jsdom | `frontend/tests/` | Sesión, rutas protegidas, formularios, filtros y cliente HTTP |
| E2E | Playwright (Chromium) | `frontend/e2e/` | 5 flujos reales de usuario en el navegador |

Reglas de aislamiento:

- Las pruebas de API usan `proveedores_test` (`MONGODB_URI_TEST`); nunca la base
  de desarrollo.
- Los E2E usan `proveedores_e2e`, se siembran antes de cada corrida y levantan
  sus propios servidores en los puertos 4100 (API) y 5174 (Vite).
- `backend/scripts/preparar-e2e.js` se niega a borrar una base cuyo nombre no
  contenga `e2e`.
- En CI cada job levanta su propio servicio de MongoDB 8.

## Diseño y accesibilidad

- Tokens en `:root` para color, espaciado (`--space-*`), tipografía, radios,
  sombras y foco (`--color-focus`).
- Primitivas en `frontend/src/components/ui/`: `Button`/`ButtonLink`,
  `FormField`, `Alert`, `Badge`, `Card`, `Modal`, `Pagination` y `EmptyState`.
  Mantienen las clases CSS existentes para no romper la estética ni las pruebas.
- `FormField` genera ids con `useId`, asocia la etiqueta con `htmlFor` y enlaza
  ayuda/error con `aria-describedby`; el error vive en una región `aria-live`.
- `Modal` atrapa el foco con `Tab`, cierra con `Escape`, bloquea el scroll y
  devuelve el foco al disparador.
- La navbar colapsa en un menú móvil con `aria-expanded`, `aria-controls`,
  cierre con `Escape` y al activar cualquier enlace.
- `usePageMeta` actualiza título, descripción y Open Graph en cada ruta.
- `utils/format.js` centraliza `Intl` para fechas y teléfonos, y genera enlaces
  `tel:`, `mailto:` y `https://wa.me/52…`.
- Accesibilidad verificada con axe en E2E y una prueba de desbordes horizontales
  a 360, 768 y 1280 px.

## Checklist de cierre — Fase 1

- [x] Estructura raíz `backend/` + `frontend/` y `.gitignore`
- [x] Backend con ES Modules y dependencias instaladas
- [x] `.env.example` y `.env` locales (el `.env` no se versiona)
- [x] `app.js` con CORS, JSON, logger y rutas
- [x] `GET /api/health` con estado real de MongoDB
- [x] SPA React + Vite + React Router
- [x] Vistas base y `Navbar`
- [x] Cliente HTTP centralizado
- [x] MongoDB local instalado y health check en `200`
- [x] `npm run dev` verificado en ambos proyectos
- [x] Commit y push de la Fase 1

## Estado actual y siguiente paso

Las fases 1 a 4 están implementadas y verificadas. Del plan de mejora están
completas las etapas 0 a 4 (base profesional, seguridad, pruebas/CI y UX/UI con
accesibilidad); la siguiente es la etapa 5 (arquitectura y datos). El despliegue
en OCI sigue pendiente de autorización.

Antes de iniciar una etapa nueva:

1. Confirmar que `/api/health` responda `200`.
2. Ejecutar `npm run lint`, `npm run format:check`, `npm test`, `npm run test:e2e`
   y `npm run build` en la raíz.
3. Revisar el checklist de la etapa correspondiente en el plan de mejora.

