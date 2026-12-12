# Guía de contribución

Gracias por contribuir al **Catálogo de Proveedores Escolares**. Este documento
resume las reglas para mantener el proyecto consistente y verificable.

## Requisitos

- Node.js 22 LTS (ver `.nvmrc` y `engines` en los `package.json`).
- MongoDB escuchando en `127.0.0.1:27017`.
- Editor con soporte de [EditorConfig](https://editorconfig.org).

## Puesta en marcha

```bash
# Backend
cd backend
Copy-Item .env.example .env
npm install
npm run seed
npm run dev

# Frontend (otra terminal)
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Desde la raíz también puedes usar:

```bash
npm run dev:api
npm run dev:web
npm run lint
npm run format:check
npm run build
```

## Ramas

| Prefijo | Uso | Ejemplo |
| --- | --- | --- |
| `feat/` | Nueva funcionalidad | `feat/buscador-proveedores` |
| `fix/` | Corrección de errores | `fix/permisos-edicion` |
| `docs/` | Solo documentación | `docs/manual-usuario` |
| `chore/` | Herramientas y mantenimiento | `chore/ci-github-actions` |
| `test/` | Pruebas | `test/api-auth` |

La rama principal de trabajo es `jonycopia`. No se hace push directo a `main`.

## Commits

Se usa [Conventional Commits](https://www.conventionalcommits.org/):

```text
tipo(alcance): descripción en imperativo
```

Tipos permitidos: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `style`,
`perf`.

Ejemplos:

```text
feat(proveedores): agregar buscador con debounce
fix(auth): impedir edición de proveedores ajenos
docs(readme): documentar credenciales de demostración
```

Reglas:

- Un commit por cambio lógico.
- Mensaje en español, modo imperativo y sin punto final.
- No mezclar refactors con funcionalidades.

## Calidad antes de cada push

```bash
npm run lint
npm run format:check
npm run build
```

Cuando existan las suites de pruebas (Etapa 3 del plan):

```bash
npm --prefix backend test
npm --prefix frontend test
```

## Estilo de código

- Prettier es la fuente de verdad del formato (`.prettierrc.json`).
- Oxlint revisa errores y reglas de React.
- Frontend: componentes en PascalCase, hooks con prefijo `use`.
- Backend: ES Modules, controladores delgados y errores con `statusCode`.
- Textos de interfaz en español, con acentos y sin jerga innecesaria.

## Contrato de la API

- Éxito: `{ success: true, data }`.
- Error: `{ success: false, message, errors? }`.
- No romper el contrato sin actualizar `docs/api.http`, `docs/PLAN_TECNICO.md`
  y el README.

## Seguridad

- Nunca versionar `.env`, tokens, contraseñas ni llaves.
- No registrar datos sensibles en logs.
- Validar siempre en el backend; ocultar un botón no es autorización.
- Reportar vulnerabilidades en privado antes de abrir un issue público.

## Documentación

- Cambios de comportamiento: README y `docs/PLAN_TECNICO.md`.
- Pasos de despliegue: `docs/DESPLIEGUE_OCI.md`.
- Hoja de ruta: `docs/PLAN_MEJORA_PROFESIONAL.md`.
