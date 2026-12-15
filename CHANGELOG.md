# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
el versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Añadido
- Etapa 7 (documentación de cierre): README final, manual de usuario, manual de admin y guion de demo.



- Etapa 6 (despliegue y operación, entregables en repo):
  - deploy/ con Nginx, PM2 (ecosystem.config.cjs), envs de producción y guía operativa.
  - Scripts deploy/backup-mongodb.sh (retención) y deploy/redeploy.sh.
  - Guía OCI actualizada para usar archivos versionados; pendientes acciones en servidor (HTTPS/dominio, cron, monitoreo, reinicio).
- Etapa 5 (arquitectura y datos):
  - Catálogos compartidos en `shared/catalogo.js` consumidos por backend y frontend.
  - Capa `services/proveedoresService.js` con listados `.lean()` + proyección y controladores HTTP delgados.
  - Índice de texto en proveedores y seed con modos `--base`, `--demo` y `--reset`.
  - Scripts `backup`/`restore` (mongodump/mongorestore) y carpeta `backups/` ignorada.
  - OpenAPI 3.1 + Swagger UI en `/api/docs` (deshabilitado en producción salvo `EXPOSE_DOCS=true`).
  - Logs estructurados con `pino-http` y `x-request-id` por petición.
  - Documento `docs/ARQUITECTURA.md` con diagramas Mermaid.
### AÃ±adido

- Etapa 4 (UX/UI y accesibilidad):
  - Sistema de diseÃ±o con tokens de color, espaciado, tipografÃ­a, radios, sombras
    y foco, mÃ¡s primitivas reutilizables en `frontend/src/components/ui/`.
  - MenÃº mÃ³vil con `aria-expanded`, cierre con `Escape` y al navegar; skip link
    â€œSaltar al contenidoâ€; foco visible y `prefers-reduced-motion`.
  - Formularios con errores asociados por `aria-describedby` y anunciados por
    `aria-live`; diÃ¡logo modal con foco atrapado y restauraciÃ³n al disparador.
  - TÃ­tulo, descripciÃ³n y Open Graph por ruta; telÃ©fonos y fechas con `Intl`
    (`es-MX`) y enlace de WhatsApp en la ficha.
  - E2E de accesibilidad con axe (8 vistas, sin hallazgos graves) y de
    desbordes a 360, 768 y 1280 px.
- Etapa 3 (pruebas automatizadas y CI):
  - Vitest + React Testing Library con 35 pruebas de frontend
    (`AuthContext`, `ProtectedRoute`, formularios, filtros y cliente HTTP).
  - Playwright con 5 flujos E2E sobre una base aislada `proveedores_e2e`:
    registro â†’ alta â†’ ficha â†’ ediciÃ³n â†’ borrado admin, login fallido, ruta
    protegida, filtros y sesiÃ³n persistente.
  - CI con tres jobs (backend, frontend y E2E), `format:check`, umbrales de
    cobertura y artefactos descargables de cobertura y del reporte Playwright.
  - Script `seed:e2e` con guarda que impide borrar una base cuyo nombre no
    contenga `e2e`.
- Etapa 2 (seguridad y robustez):
  - ValidaciÃ³n de entrada con Zod para registro, login, proveedores y filtros;
    los errores se devuelven por campo con `{ success: false, message, errors }`.
  - Los errores de Ã­ndice duplicado (`409`) tambiÃ©n se normalizan como
    `errors: [{ field, message }]`, sin exponer valores internos de MongoDB.
  - JWT firmado y verificado con `issuer` y `audience`; `passwordChangedAt`
    invalida los tokens emitidos antes del Ãºltimo cambio de contraseÃ±a.
  - Nuevo endpoint `PUT /api/auth/password`, que devuelve un token nuevo y
    cierra las demÃ¡s sesiones.
  - Middleware que rechaza claves peligrosas de MongoDB (`$`, `.`,
    `__proto__`â€¦) en el body.
  - `npm run seed` bloqueado en producciÃ³n salvo `SEED_ALLOW_PROD=true` y
    contraseÃ±as propias de 12+ caracteres.
  - Dependabot semanal para backend, frontend y GitHub Actions; `npm audit` sin
    vulnerabilidades (override de `minimatch` a la versiÃ³n corregida).
  - Riesgo de `localStorage` y alternativa con cookies `httpOnly` documentados
    en `docs/PLAN_TECNICO.md`.
- ConfirmaciÃ³n de contraseÃ±a en el formulario de registro.
- 85 pruebas automatizadas del backend (Vitest + Supertest) y 54 del frontend
  (Vitest + React Testing Library), mÃ¡s 16 flujos E2E con Playwright
  (5 funcionales, 8 de accesibilidad y 3 de desbordes).
- Buscador con retraso sincronizado a la URL, orden y paginaciÃ³n (`page`, `limit`, `sort`) en API e interfaz.
- Propiedad de proveedores (`creadoPor`, `actualizadoPor`): solo el autor o un admin puede editar.
- Vista y endpoint "Mis proveedores" (`/mis-proveedores`, `GET /api/proveedores/mios`).
- Seguridad: `helmet`, `compression`, lÃ­mite de intentos en login/registro y lÃ­mite general de la API.
- Ãndice Ãºnico `nombreEmpresa + municipio` con mensaje 409 claro; contraseÃ±a con letra y nÃºmero.
- Lista blanca de campos al crear/editar (evita asignaciÃ³n masiva).
- Feedback de interfaz: toasts de Ã©xito/error, modal accesible para eliminar y
  skeletons de carga en listado, ficha y formulario.

- Etapa 0 del plan de mejora: `.editorconfig`, `.nvmrc`, Prettier, scripts raÃ­z,
  `LICENSE`, `CONTRIBUTING.md` y este changelog.
- CorrecciÃ³n de acentos y microcopy en la interfaz y en los mensajes de la API.

## [1.0.0] - 2026-12-11

### AÃ±adido

- Backend Express 5 + Mongoose 9 con health check real y cierre ordenado.
- AutenticaciÃ³n JWT, roles `usuario`/`admin` y rutas protegidas.
- CRUD de proveedores con filtros por municipio, giro y bÃºsqueda.
- Frontend React 19 + Vite 8 + React Router 7.
- Listado, ficha, alta y ediciÃ³n de proveedores.
- Seed idempotente con 10 proveedores y 2 usuarios de demostraciÃ³n.
- DocumentaciÃ³n: README, plan tÃ©cnico, plan por fases, `api.http` y guÃ­a OCI.






