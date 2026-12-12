# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
el versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Añadido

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
