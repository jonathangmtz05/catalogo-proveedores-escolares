# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
el versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Añadido

- Etapa 4 (UX/UI y accesibilidad):
  - Sistema de diseño con tokens de color, espaciado, tipografía, radios, sombras
    y foco, más primitivas reutilizables en `frontend/src/components/ui/`.
  - Menú móvil con `aria-expanded`, cierre con `Escape` y al navegar; skip link
    “Saltar al contenido”; foco visible y `prefers-reduced-motion`.
  - Formularios con errores asociados por `aria-describedby` y anunciados por
    `aria-live`; diálogo modal con foco atrapado y restauración al disparador.
  - Título, descripción y Open Graph por ruta; teléfonos y fechas con `Intl`
    (`es-MX`) y enlace de WhatsApp en la ficha.
  - E2E de accesibilidad con axe (8 vistas, sin hallazgos graves) y de
    desbordes a 360, 768 y 1280 px.
- Etapa 3 (pruebas automatizadas y CI):
  - Vitest + React Testing Library con 35 pruebas de frontend
    (`AuthContext`, `ProtectedRoute`, formularios, filtros y cliente HTTP).
  - Playwright con 5 flujos E2E sobre una base aislada `proveedores_e2e`:
    registro → alta → ficha → edición → borrado admin, login fallido, ruta
    protegida, filtros y sesión persistente.
  - CI con tres jobs (backend, frontend y E2E), `format:check`, umbrales de
    cobertura y artefactos descargables de cobertura y del reporte Playwright.
  - Script `seed:e2e` con guarda que impide borrar una base cuyo nombre no
    contenga `e2e`.
- Etapa 2 (seguridad y robustez):
  - Validación de entrada con Zod para registro, login, proveedores y filtros;
    los errores se devuelven por campo con `{ success: false, message, errors }`.
  - Los errores de índice duplicado (`409`) también se normalizan como
    `errors: [{ field, message }]`, sin exponer valores internos de MongoDB.
  - JWT firmado y verificado con `issuer` y `audience`; `passwordChangedAt`
    invalida los tokens emitidos antes del último cambio de contraseña.
  - Nuevo endpoint `PUT /api/auth/password`, que devuelve un token nuevo y
    cierra las demás sesiones.
  - Middleware que rechaza claves peligrosas de MongoDB (`$`, `.`,
    `__proto__`…) en el body.
  - `npm run seed` bloqueado en producción salvo `SEED_ALLOW_PROD=true` y
    contraseñas propias de 12+ caracteres.
  - Dependabot semanal para backend, frontend y GitHub Actions; `npm audit` sin
    vulnerabilidades (override de `minimatch` a la versión corregida).
  - Riesgo de `localStorage` y alternativa con cookies `httpOnly` documentados
    en `docs/PLAN_TECNICO.md`.
- Confirmación de contraseña en el formulario de registro.
- 85 pruebas automatizadas del backend (Vitest + Supertest) y 54 del frontend
  (Vitest + React Testing Library), más 16 flujos E2E con Playwright
  (5 funcionales, 8 de accesibilidad y 3 de desbordes).
- Buscador con retraso sincronizado a la URL, orden y paginación (`page`, `limit`, `sort`) en API e interfaz.
- Propiedad de proveedores (`creadoPor`, `actualizadoPor`): solo el autor o un admin puede editar.
- Vista y endpoint "Mis proveedores" (`/mis-proveedores`, `GET /api/proveedores/mios`).
- Seguridad: `helmet`, `compression`, límite de intentos en login/registro y límite general de la API.
- Índice único `nombreEmpresa + municipio` con mensaje 409 claro; contraseña con letra y número.
- Lista blanca de campos al crear/editar (evita asignación masiva).
- Feedback de interfaz: toasts de éxito/error, modal accesible para eliminar y
  skeletons de carga en listado, ficha y formulario.

- Etapa 0 del plan de mejora: `.editorconfig`, `.nvmrc`, Prettier, scripts raíz,
  `LICENSE`, `CONTRIBUTING.md` y este changelog.
- Corrección de acentos y microcopy en la interfaz y en los mensajes de la API.

## [1.0.0] - 2026-12-11

### Añadido

- Backend Express 5 + Mongoose 9 con health check real y cierre ordenado.
- Autenticación JWT, roles `usuario`/`admin` y rutas protegidas.
- CRUD de proveedores con filtros por municipio, giro y búsqueda.
- Frontend React 19 + Vite 8 + React Router 7.
- Listado, ficha, alta y edición de proveedores.
- Seed idempotente con 10 proveedores y 2 usuarios de demostración.
- Documentación: README, plan técnico, plan por fases, `api.http` y guía OCI.
