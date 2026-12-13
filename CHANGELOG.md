# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
el versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Añadido

- 65 pruebas automatizadas del backend (Vitest + Supertest) y flujo de CI en GitHub Actions.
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
