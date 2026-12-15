# Plan de mejora profesional — Catálogo de Proveedores Escolares

> Documento de trabajo para llevar el proyecto del cumplimiento académico a un
> nivel profesional: producto completo, seguro, probado, documentado y
> desplegado. Complementa `PLAN_DE_PROGRAMACION.md` (fases del curso) y
> `PLAN_TECNICO.md` (decisiones ya aplicadas).

## 1. Propósito

El proyecto ya funciona de punta a punta: autenticación JWT, roles, CRUD,
filtros, edición, seed y documentación. Este plan responde a una pregunta
distinta: **¿qué falta para que se vea y se comporte como un producto real?**

El objetivo no es agregar funciones porque sí, sino cerrar brechas concretas en
cinco dimensiones:

1. **Producto**: que el usuario pueda buscar, paginar y administrar su información.
2. **Seguridad**: que la API resista abuso, validación incorrecta y accesos indebidos.
3. **Calidad**: que los cambios se prueben solos y no dependan de revisar a mano.
4. **Experiencia**: que la interfaz se sienta cuidada en escritorio y móvil.
5. **Operación**: que se pueda publicar, actualizar y recuperar sin sustos.

---

## 2. Radiografía actual

### 2.1 Lo que ya está bien

| Área | Estado actual |
| --- | --- |
| Stack | React 19 + Vite 8 + React Router 7; Express 5 + Mongoose 9 + MongoDB |
| Autenticación | Registro, login, `/auth/me`, JWT con vigencia y roles `usuario`/`admin` |
| Autorización | Rutas protegidas en frontend y backend; borrado solo admin |
| CRUD | Alta, listado, ficha, edición y eliminación de proveedores |
| Filtros | `municipio`, `giro` y `q` en backend; municipio y giro en la URL del frontend |
| Datos | Modelo con validaciones, enums e índice `municipio + giro` |
| Contrato API | Respuestas `{ success, data }` y errores `{ success, message, errors? }` |
| Resiliencia | Health check real, cierre ordenado, API arranca sin MongoDB |
| Presentación | Home, listado, ficha, formularios, 404, estados de carga/error/vacío |
| Datos demo | `seed.js` idempotente con 10 proveedores y 2 usuarios |
| Documentación | README, plan técnico, plan por fases, `api.http` y guía OCI |
| Verificación | Flujos probados en navegador y 22 casos de API ejecutados |

### 2.2 Brechas detectadas

| # | Dimensión | Situación actual | Riesgo / impacto | Mejora propuesta | Prioridad |
| --- | --- | --- | --- | --- | --- |
| 1 | Autorización | Cualquier usuario autenticado puede editar **cualquier** proveedor (`PUT` solo usa `protect`) | Un usuario puede alterar datos ajenos | Campo `creadoPor`; editar solo el dueño o un admin | Alta |
| 2 | Seguridad | Sin `helmet`, sin rate limit, sin sanitización de entrada | Fuerza bruta, XSS/inyección, headers débiles | `helmet`, `express-rate-limit`, validación con Zod | Alta |
| 3 | Búsqueda | El backend soporta `q`, pero la interfaz no tiene buscador | Función invisible para el usuario | Buscador con debounce sincronizado a la URL | Alta |
| 4 | Escalabilidad | Listado sin paginación ni orden | Con 100+ registros la vista se vuelve pesada | `page`, `limit`, `total`, orden configurable | Alta |
| 5 | Pruebas | Solo pruebas manuales y scripts temporales | Cada cambio puede romper algo sin avisar | Vitest + Supertest + Playwright + CI | Alta |
| 6 | Despliegue | Guía OCI lista, pero sin instancia ni HTTPS | No hay URL pública para la demo | Desplegar con PM2, Nginx y Certbot | Alta |
| 7 | UX | `window.confirm`, sin toasts, sin skeletons, navbar móvil básica | Percepción de prototipo | Modal, toasts, skeletons y menú móvil | Media |
| 8 | Ortografía | Textos sin acentos: “sesion”, “telefono”, “Catalogo”, “direccion” | Inconsistencia visible y poco profesional | Revisar todo el microcopy y datos | Media |
| 9 | Validación | Reglas repartidas entre controladores, Mongoose y formularios | Reglas que se contradicen o se olvidan | Esquemas Zod compartidos por endpoint | Media |
| 10 | Modelo | Sin autor, sin borrado lógico, sin unicidad de proveedor | Duplicados y pérdida de trazabilidad | `creadoPor`, `actualizadoPor`, soft delete, índice único | Media |
| 11 | Contratos | `GIROS`, `MUNICIPIOS` y roles duplicados en backend y frontend | Se desincronizan con el tiempo | Carpeta `shared/` o generación desde una fuente | Media |
| 12 | Calidad | Backend sin lint ni formato; sin `.editorconfig` ni versión de Node fija | Estilos mezclados y fallos por versión | Oxlint + Prettier + `.nvmrc` + `engines` | Media |
| 13 | CI/CD | No hay pipeline; todo se valida a mano | Errores llegan a `main` | GitHub Actions con lint, test y build | Media |
| 14 | Observabilidad | Solo `morgan`; sin request ID ni errores centralizados | Difícil diagnosticar en producción | Pino + request ID; Sentry opcional | Baja |
| 15 | Datos | Sin respaldos ni restauración probada | Pérdida total ante un fallo | `mongodump` programado + simulacro de restore | Media |
| 16 | SEO | Título y descripción estáticos para todas las rutas | Fichas no se comparten bien | Metadatos por ruta + Open Graph | Baja |
| 17 | Accesibilidad | Hay `aria-label`, pero faltan `aria-live`, foco y skip link | Usuarios de teclado/lector con fricción | Auditoría axe + navegación por teclado | Media |
| 18 | Documentación | README sin capturas, integrantes, arquitectura ni demo | La rúbrica no ve el trabajo real | README final + manuales + guion de demo | Alta |
| 19 | Producto | Sin perfil, sin “mis proveedores”, sin administración de usuarios | Roles existen, pero no se aprovechan | Perfil + “mis proveedores” + panel admin | Baja |
| 20 | Rendimiento | Un solo bundle de ~290 KB; sin compresión ni caché | Carga inicial mejorable | Code splitting, `compression`, cache headers | Baja |

---

## 3. Principios rectores

1. **Primero lo que se ve y se califica**: búsqueda, paginación, permisos,
   seguridad y despliegue antes que funciones exóticas.
2. **Nada se declara terminado sin prueba**: API, navegador y build.
3. **Una sola fuente de verdad**: catálogos y validaciones compartidos.
4. **Seguridad en el backend, comodidad en el frontend**: ocultar un botón no es
   proteger una ruta.
5. **Documentar mientras se construye**: capturas, decisiones y comandos al día.
6. **Commits pequeños y verificables**, con mensajes `feat/fix/docs/test/chore`.

---

## 4. Tres rutas según el tiempo disponible

| Ruta | Tiempo estimado | Qué incluye | Resultado |
| --- | --- | --- | --- |
| **A. Cierre sólido** | 2–3 días | Búsqueda, paginación, permisos, seguridad básica, acentos, README y demo | Proyecto académico bien presentado |
| **B. Profesional** | 7–10 días | Ruta A + pruebas automatizadas, CI, UX pulida, OpenAPI, respaldos y HTTPS | Producto defendible como portafolio |
| **C. Completa** | 12–15 días | Ruta B + perfil, panel admin, subida de logo, Docker, monitoreo y PWA | Base lista para crecer |

La ruta recomendada para este proyecto es la **B**, ejecutada por etapas para no
romper lo que ya funciona.

---

## 5. Plan detallado por etapas

### Etapa 0 — Higiene y estándares

**Meta:** que todo el equipo (y cualquier revisor) trabaje con las mismas reglas.

- [x] Crear `.editorconfig` (UTF-8, LF, indentación de 2 espacios).
- [x] Crear `.nvmrc` con `22` y agregar `engines.node` en ambos `package.json`.
- [x] Instalar Oxlint y Prettier también en `backend/`; scripts `lint`,
      `format` y `format:check` en ambos proyectos.
- [x] Agregar `package.json` raíz con atajos:
      `dev:api`, `dev:web`, `lint`, `format`, `build`.
- [x] Agregar `LICENSE` (MIT) y `CHANGELOG.md` con formato Keep a Changelog.
- [x] Crear `CONTRIBUTING.md` con convención de ramas y commits.
- [x] Revisar acentos y microcopy en toda la interfaz:
      “sesión”, “teléfono”, “catálogo”, “dirección”, “descripción”, “cómo”,
      “está”, “más”, “aquí”.
- [x] Actualizar `PLAN_TECNICO.md`: quitar el “Siguiente fase” obsoleto y
      enlazar este documento.

**Archivos:** `.editorconfig`, `.nvmrc`, `package.json`, `CONTRIBUTING.md`,
`LICENSE`, `CHANGELOG.md`, `frontend/src/**/*.jsx`, `backend/package.json`.

**Criterio de aceptación:** `npm run lint` pasa en ambos proyectos; no quedan
textos sin acentos en la UI; el README explica cómo contribuir.

**Esfuerzo:** 4–6 horas.

---

### Etapa 1 — Producto completo

**Meta:** que el directorio se comporte como una aplicación real, no como una
demo de 10 registros.

#### 1.1 Buscador visible

- [x] Agregar campo de búsqueda en `ProveedoresList.jsx`.
- [x] Sincronizar `q` con la URL (`?q=...`).
- [x] Debounce de 300–400 ms para no disparar una petición por tecla.
- [x] Botón “Limpiar” que borre búsqueda y filtros.
- [x] Mostrar el término activo en el resumen de resultados.

#### 1.2 Paginación y orden

- [x] Backend: aceptar `page` (mínimo 1) y `limit` (1–50, default 12).
- [x] Backend: devolver `data`, `total`, `page`, `pages` y `limit`.
- [x] Backend: aceptar `sort=nombre|-nombre|recientes|antiguos`.
- [x] Frontend: controles “Anterior / Siguiente” y “Página X de Y”.
- [x] Conservar filtros, búsqueda y orden al cambiar de página.
- [x] Volver a la página 1 cuando cambie un filtro.

#### 1.3 Propiedad de los proveedores

- [x] Agregar `creadoPor` (ref `User`) y `actualizadoPor` al modelo.
- [x] En `POST`, guardar `req.user._id` como autor.
- [x] En `PUT`, permitir solo al dueño o a un admin.
- [x] En el frontend, mostrar “Editar” solo al dueño o admin.
- [x] Crear vista “Mis proveedores” (`/mis-proveedores`) para usuarios
      autenticados.
- [x] Mostrar “Última actualización” en la ficha.

#### 1.4 Duplicados y feedback

- [x] Índice único `{ nombreEmpresa, municipio }` con mensaje claro `409`.
- [x] Reemplazar `window.confirm` por un modal accesible.
- [x] Agregar sistema de toasts para éxito y error.
- [x] Mostrar skeletons de tarjetas y ficha en lugar de solo un spinner.

#### 1.5 Perfil y administración (opcional dentro de esta etapa)

- [ ] Página `/perfil`: cambiar nombre y contraseña.
- [ ] Endpoint `PUT /api/auth/me` y `PUT /api/auth/password`.
- [ ] Panel `/admin/usuarios`: listar usuarios, cambiar rol, eliminar cuenta.
- [ ] Proteger el panel con `ProtectedRoute adminOnly`.

**Archivos:** `backend/src/models/Proveedor.js`,
`backend/src/controllers/proveedorController.js`,
`backend/src/routes/proveedorRoutes.js`, `frontend/src/pages/ProveedoresList.jsx`,
`frontend/src/pages/ProveedorDetail.jsx`, `frontend/src/pages/ProveedorForm.jsx`,
`frontend/src/services/api.js`, `frontend/src/App.jsx`.

**Criterio de aceptación:** se puede buscar “papelería” y ver resultados;
paginar conserva filtros; un usuario no puede editar un proveedor ajeno; un
admin sí; los duplicados devuelven un mensaje entendible.

**Esfuerzo:** 1.5–2 días.

---

### Etapa 2 — Seguridad y robustez

**Meta:** que la API no dependa de que el cliente se porte bien.

- [x] `helmet()` con CSP razonable para una SPA.
- [x] `express-rate-limit`:
      - `/api/auth/login` y `/api/auth/register`: 10 intentos / 15 min.
      - API general: 300 solicitudes / 15 min.
- [x] `compression()` para respuestas JSON.
- [x] Validación con Zod:
      - `registerSchema`, `loginSchema`, `proveedorSchema`,
        `proveedorUpdateSchema`, `filtrosSchema` (`backend/src/validation/schemas.js`).
      - Mapear `ZodError` al contrato `{ success: false, message, errors }`.
- [x] Contraseña: 8–72 caracteres, al menos una letra y un número.
- [x] Confirmación de contraseña en el registro del frontend.
- [x] JWT con `issuer` y `audience`; validar ambos al verificar.
- [x] Invalidar sesiones al cambiar contraseña (`passwordChangedAt`).
- [x] Rechazar claves peligrosas (`$`, `.`) en el body.
- [x] `seed`: negarse a correr con `NODE_ENV=production` salvo
      `SEED_ALLOW_PROD=true`; exigir contraseñas personalizadas.
- [x] `npm audit` sin vulnerabilidades altas; Dependabot activado.
- [x] Documentar el riesgo de guardar el token en `localStorage` y la
      alternativa con cookies `httpOnly` (nivel avanzado).

**Criterio de aceptación:** pruebas de login masivo devuelven `429`; un body con
campos inválidos devuelve `400` con errores por campo; los headers incluyen
`Content-Security-Policy`, `X-Content-Type-Options` y `X-Frame-Options`.

**Esfuerzo:** 1–1.5 días.

---

### Etapa 3 — Pruebas automatizadas y CI

**Meta:** que un cambio roto se detecte sin abrir el navegador.

#### 3.1 Backend

- [x] Instalar `vitest` y `supertest`. Las pruebas usan una base real aislada
      (`proveedores_test`); en CI se levanta MongoDB 8 como servicio, así que no
      hace falta `mongodb-memory-server`.
- [x] Probar:
      - health `200` y `503`;
      - registro, duplicado, contraseña débil y correo inválido;
      - login correcto, incorrecto y sin campos;
      - `/auth/me` con token, sin token y token inválido;
      - listado, filtros, búsqueda, paginación y orden;
      - alta, edición, borrado; permisos de dueño/admin;
      - `404` de proveedor y de ruta;
      - validaciones de Mongoose y contrato de errores.
- [x] Separar pruebas en `backend/tests/` con helpers de login y datos.

#### 3.2 Frontend

- [x] Vitest + React Testing Library (`frontend/tests/`).
- [x] Probar `AuthContext`, `ProtectedRoute`, validaciones de
      `ProveedorForm`, filtros de `ProveedoresList`, `Login`, `Register` y el
      cliente HTTP.
- [x] Playwright para 5 flujos E2E (`frontend/e2e/`):
      registro → alta → ficha → edición → borrado admin;
      login fallido; ruta protegida; filtros; sesión persistente.

#### 3.3 CI

- [x] Extender `.github/workflows/ci.yml`:
      - Node 22, caché de npm;
      - `npm ci`, lint, `format:check`, pruebas y build en frontend;
      - lint, `format:check` y tests con cobertura en backend;
      - job E2E con MongoDB 8 y Chromium de Playwright;
      - artefactos de cobertura y del reporte Playwright.
- [ ] Proteger la rama `main`/`jonycopia` con CI obligatorio (requiere
      configurarlo en la interfaz de GitHub).
- [x] Meta de cobertura: ≥ 75 % en controladores y middleware críticos
      (umbrales en `backend/vitest.config.js`).

**Criterio de aceptación:** un PR con un fallo intencional no pasa CI; el
reporte de cobertura se descarga desde Actions.

**Resultado:** 85 pruebas de backend (93.3 % de líneas), 35 de frontend y 5
flujos E2E. Los E2E levantan una API en el puerto 4100 y Vite en 5174 sobre una
base `proveedores_e2e` que se recrea y siembra antes de cada corrida, de modo
que nunca tocan la base de desarrollo.

**Esfuerzo:** 1.5–2 días.

---

### Etapa 4 — UX/UI profesional

**Meta:** que la aplicación se sienta cuidada y accesible.

- [x] Definir tokens de diseño en `index.css`: color, espaciado, radios,
      sombras y tipografía.
- [x] Extraer primitivas reutilizables en `src/components/ui/`:
      `Button`, `FormField`, `Alert`, `Badge`, `Card`, `Modal`, `Pagination` y
      `EmptyState`. Los `Skeleton` siguen en `components/Skeletons.jsx`.
- [x] Toasts con `role="status"` y `aria-live="polite"`.
- [x] Modal de confirmación con foco atrapado y cierre con `Escape`.
- [x] Skeletons en listado y ficha.
- [x] Menú móvil (hamburguesa) con `aria-expanded`, foco y cierre al navegar.
- [x] Revisar 360 px, 768 px y 1280 px con una prueba de desbordes.
- [x] Accesibilidad:
      - skip link “Saltar al contenido”;
      - `:focus-visible` visible;
      - errores con `aria-describedby` y `aria-live`;
      - contraste AA;
      - `prefers-reduced-motion`.
- [x] Metadatos por ruta (título y descripción) y Open Graph.
- [x] Formatear teléfonos y fechas con `Intl` (`es-MX`).
- [x] Enlace de WhatsApp (`https://wa.me/52...`) en la ficha.
- [x] Revisar ortografía y consistencia de todo el texto.

**Criterio de aceptación:** axe sin errores críticos; navegación completa con
teclado; Lighthouse ≥ 90 en accesibilidad y buenas prácticas; capturas móviles
sin desbordes.

**Resultado:** 8 pruebas de axe sobre las vistas públicas, ficha y menú móvil,
sin hallazgos graves; 3 pruebas de desbordes a 360, 768 y 1280 px; skip link y
trampa de foco cubiertos con pruebas de componentes y E2E. Queda pendiente
registrar la medición de Lighthouse cuando se publique el sitio.

**Esfuerzo:** 1.5–2 días.

---

### Etapa 5 — Arquitectura y datos

**Meta:** que el código y la base soporten el crecimiento sin reescrituras.

- [x] Mover `GIROS`, `MUNICIPIOS`, `ROLES`, `EMAIL_REGEX` y
      `TELEFONO_REGEX` a `shared/` (o generarlos desde un solo archivo).
- [x] Separar controladores de servicios (`services/proveedoresService.js`).
- [x] Usar `.lean()` y proyecciones en listados.
- [x] Índices:
      - texto en `nombreEmpresa`, `descripcion` y `nombreContacto`;
      - `{ municipio: 1, giro: 1 }` (ya existe);
      - `{ creadoPor: 1 }` y `{ createdAt: -1 }`.
- [x] Seed con modos `--demo` y `--reset`; datos base separados de datos demo.
- [x] Script `npm run backup` con `mongodump` y `npm run restore`.
- [x] Documento `docs/ARQUITECTURA.md` con diagrama Mermaid y flujo de datos.
- [x] OpenAPI 3.1 + Swagger UI en `/api/docs` (deshabilitado en producción salvo `EXPOSE_DOCS=true`).
- [x] Logs con `pino` y `request-id` (Sentry opcional, pendiente).

**Criterio de aceptación:** `EXPLAIN` del listado usa índice; Swagger documenta
todos los endpoints; un respaldo se restaura en una base temporal sin errores.

**Esfuerzo:** 1–1.5 días.

---

### Etapa 6 — Despliegue y operación

**Meta:** que exista una URL pública estable y un procedimiento de actualización.

- [ ] Versionar los archivos de despliegue:
      - `deploy/nginx.conf`;
      - `ecosystem.config.cjs`;
      - `.env.production.example`;
      - `deploy/README.md`.
- [ ] OCI: Ubuntu 24.04, Node 22, MongoDB 8, PM2 y Nginx.
- [ ] Abrir solo `22` (IP propia), `80` y `443`.
- [ ] Dominio + HTTPS con Certbot (o Caddy) y renovación automática.
- [ ] `CORS_ORIGIN` con el dominio real; `JWT_SECRET` nuevo y largo.
- [ ] Seed con contraseñas personalizadas; no dejar credenciales demo.
- [ ] Respaldos diarios con `mongodump` y retención de 7 días.
- [ ] `pm2-logrotate` y rotación de logs de Nginx.
- [ ] Monitoreo externo del health check (UptimeRobot o similar).
- [ ] Probar reinicio completo de la instancia.
- [ ] Opcional: `docker-compose.yml` para paridad local/producción.

**Criterio de aceptación:** `https://dominio/api/health` responde `200`;
recargar `/proveedores` no da `404`; tras reiniciar la instancia todo vuelve
solo; SSL Labs ≥ A.

**Esfuerzo:** 1–2 días + tiempo de la instancia.

---

### Etapa 7 — Documentación y demo

**Meta:** que cualquier persona entienda, ejecute y evalúe el proyecto sin ayuda.

- [ ] README final con:
      - badges (build, licencia, Node);
      - integrantes y tabla de aportaciones;
      - capturas o GIF de las vistas principales;
      - diagrama de arquitectura;
      - instalación local paso a paso;
      - variables de entorno;
      - credenciales demo;
      - tabla de endpoints;
      - scripts;
      - despliegue y redeploy;
      - solución de problemas;
      - licencia.
- [ ] `docs/MANUAL_USUARIO.md`: buscar, filtrar, registrarse, publicar y editar.
- [ ] `docs/MANUAL_ADMIN.md`: borrar proveedores, moderar y administrar usuarios.
- [ ] `docs/DEMO.md`: guion cronometrado de menos de 5 minutos con datos exactos
      y plan B si falla internet.
- [ ] Video de respaldo de la demo.
- [ ] Esquema de diapositivas: problema, usuarios, solución, arquitectura,
      demo, seguridad, despliegue, aprendizajes.
- [ ] Auditoría final:
      - sin secretos en Git (`git log -p | Select-String JWT_SECRET`);
      - sin `console.log` de depuración;
      - sin TODOs sin dueño;
      - sin datos de prueba;
      - `npm audit` limpio;
      - árbol de trabajo limpio;
      - PDF del plan fuera de Git hasta autorización.
- [ ] Etiqueta `v1.0.0` y `CHANGELOG.md` actualizado.

**Criterio de aceptación:** un clon nuevo sigue el README y queda funcionando en
menos de 10 minutos; la demo se completa en menos de 5 minutos.

**Esfuerzo:** 1 día.

---

## 6. Backlog priorizado (MoSCoW)

### Must — sin esto no se considera profesional

| Tarea | Etapa | Esfuerzo |
| --- | --- | --- |
| Buscador `q` en la interfaz | 1 | 3 h |
| Paginación y orden | 1 | 5 h |
| Propiedad de proveedores + permisos | 1 | 4 h |
| Helmet, rate limit y compresión | 2 | 3 h |
| Validación con Zod | 2 | 4 h |
| Pruebas backend de flujos críticos | 3 | 8 h |
| CI con lint, test y build | 3 | 3 h |
| Acentos, toasts, modal y skeletons | 4 | 6 h |
| OpenAPI o `api.http` completo | 5 | 4 h |
| Despliegue OCI + HTTPS | 6 | 8 h |
| README final, manuales y demo | 7 | 6 h |

### Should — eleva mucho la percepción de calidad

| Tarea | Etapa | Esfuerzo |
| --- | --- | --- |
| “Mis proveedores” | 1 | 3 h |
| Perfil y cambio de contraseña | 1 | 4 h |
| Panel de usuarios para admin | 1 | 5 h |
| Pruebas frontend + Playwright | 3 | 8 h |
| Skeletons y diseño de componentes | 4 | 6 h |
| Metadatos por ruta y Open Graph | 4 | 3 h |
| Respaldos y restore probado | 5/6 | 3 h |
| Logs estructurados y request ID | 5 | 3 h |

### Could — diferenciadores

| Tarea | Etapa | Esfuerzo |
| --- | --- | --- |
| Subida de logo del proveedor | 4 | 6 h |
| Exportar proveedores a CSV | 5 | 3 h |
| Docker Compose | 6 | 5 h |
| PWA instalable | 7 | 4 h |
| Cookies `httpOnly` + CSRF | 2 | 8 h |
| Sentry / monitoreo de errores | 5 | 3 h |
| Notificaciones por correo | 7 | 6 h |

### Won't — fuera de alcance por ahora

- Pagos, mapas interactivos, chat en tiempo real, multi-tenant, aplicación móvil
  nativa, i18n multilingüe.

---

## 7. Calendario sugerido

### Ruta B — 3 sprints de 3 días

| Sprint | Días | Entregable |
| --- | --- | --- |
| **Sprint 1 — Producto y base** | 1–3 | Etapa 0 + búsqueda, paginación, permisos, toasts y acentos |
| **Sprint 2 — Calidad y seguridad** | 4–6 | Helmet, rate limit, Zod, pruebas backend, CI y OpenAPI |
| **Sprint 3 — Cierre** | 7–9 | UX/accesibilidad, despliegue con HTTPS, README, manuales y demo |

### Si solo hay 48 horas

1. Buscador `q` + paginación (6 h).
2. Propiedad de proveedores + permisos (4 h).
3. Helmet + rate limit + Zod básico (5 h).
4. Pruebas backend de auth y CRUD + CI (8 h).
5. Acentos + toasts + modal (4 h).
6. Despliegue + HTTPS + README con capturas + demo (10 h).

Total: ~37 h de trabajo efectivo.

---

## 8. Definition of Done (por historia)

Una tarea se considera terminada solo si cumple:

- [ ] Código con lint y build sin errores ni warnings.
- [ ] Prueba automatizada o caso manual documentado.
- [ ] Caso feliz y al menos un caso de error verificados.
- [ ] Sin secretos ni datos de prueba en el diff.
- [ ] Documentación o comentario actualizado si cambia el contrato.
- [ ] Responsive y accesible en la vista afectada.
- [ ] Commit pequeño con mensaje convencional.
- [ ] `git status` limpio y rama sincronizada.

### Quality gates del repositorio

| Gate | Comando | Cuándo |
| --- | --- | --- |
| Lint backend | `npm --prefix backend run lint` | Antes de commit |
| Lint frontend | `npm --prefix frontend run lint` | Antes de commit |
| Tests backend | `npm --prefix backend test` | Antes de push |
| Tests frontend | `npm --prefix frontend test` | Antes de push |
| Build | `npm --prefix frontend run build` | Antes de push |
| Auditoría | `npm audit --omit=dev` | Semanal |
| E2E | `npm --prefix frontend run test:e2e` | Antes de demo |

---

## 9. Matriz de riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| No conseguir instancia OCI gratuita | Media | Alto | Intentar otra región; plan B con MongoDB Atlas + Render/Railway y documentarlo |
| Micro instancia sin memoria suficiente | Media | Medio | Swap de 1 GB o MongoDB Atlas gratuito |
| Fuga de secretos en Git | Baja | Alto | `.env` ignorado, rotar `JWT_SECRET`, revisar historial antes de publicar |
| Romper auth al refactorizar | Media | Alto | Pruebas antes del refactor; commits pequeños |
| Tiempo insuficiente | Alta | Alto | Ruta A primero; etapas 0–2 y 7 son irreductibles |
| Scope creep | Alta | Medio | Congelar “Could” hasta terminar “Must” |
| Pérdida de datos | Baja | Alto | `mongodump` antes de cada cambio de modelo y restore probado |
| Token en `localStorage` comprometido por XSS | Baja | Alto | CSP, sanitización y, si hay tiempo, cookies `httpOnly` |

---

## 10. Entregables finales

1. Aplicación pública con HTTPS y health check verde.
2. Repositorio limpio, con CI en verde y etiqueta `v1.0.0`.
3. README con capturas, arquitectura, credenciales demo y guía de despliegue.
4. Manual de usuario y manual de administrador.
5. Colección `docs/api.http` + OpenAPI/Swagger.
6. Suíte de pruebas backend, frontend y E2E.
7. Guion de demo de menos de 5 minutos y video de respaldo.
8. Respaldo de base de datos y procedimiento de restauración.
9. Tabla de aportaciones del equipo y diapositivas.

---

## 11. Primeros 10 pasos concretos

1. Crear la rama `mejora-profesional` desde `jonycopia`.
2. Agregar `.editorconfig`, `.nvmrc`, `LICENSE`, `CONTRIBUTING.md` y
   `CHANGELOG.md`.
3. Configurar Oxlint + Prettier en backend y scripts raíz.
4. Corregir acentos y microcopy en toda la interfaz.
5. Implementar el buscador `q` con debounce y URL.
6. Implementar paginación y orden en backend y frontend.
7. Agregar `creadoPor` y reglas de edición por dueño/admin.
8. Instalar Helmet, rate limit, compresión y Zod.
9. Montar Vitest + Supertest y el primer bloque de pruebas de auth.
10. Crear el workflow de GitHub Actions y dejar CI en verde.

---

## 12. Checklist de seguimiento

### Etapa 0 — Higiene

- [x] `.editorconfig`
- [x] `.nvmrc` y `engines`
- [x] Lint y formato en backend
- [x] Scripts raíz
- [x] `LICENSE`, `CONTRIBUTING.md`, `CHANGELOG.md`
- [x] Acentos corregidos
- [x] `PLAN_TECNICO.md` actualizado

### Etapa 1 — Producto

- [x] Buscador `q`
- [x] Paginación
- [x] Orden
- [x] `creadoPor` y permisos de edición
- [x] "Mis proveedores"
- [x] Duplicados controlados
- [x] Toasts y modal
- [x] Skeletons
- [ ] Perfil (opcional)
- [ ] Panel admin (opcional)

### Etapa 2 — Seguridad

- [x] Helmet
- [x] Rate limit
- [x] Compresión
- [x] Zod
- [x] Política de contraseña
- [x] JWT con issuer/audience
- [x] Invalidación por cambio de contraseña
- [x] Seed protegido en producción
- [x] `npm audit` limpio

### Etapa 3 — Calidad

- [x] Vitest + Supertest
- [x] Pruebas de auth
- [x] Pruebas de proveedores
- [x] Pruebas de permisos
- [x] Vitest + RTL
- [x] Playwright E2E
- [x] GitHub Actions
- [x] Cobertura ≥ 75 %

### Etapa 4 — UX

- [x] Tokens de diseño
- [x] Componentes base
- [x] Toasts accesibles
- [x] Modal accesible
- [x] Menú móvil
- [x] Skip link
- [x] `aria-live` y foco
- [x] Metadatos por ruta
- [x] Formatos `Intl`
- [x] axe sin errores graves; Lighthouse pendiente al publicar

### Etapa 5 — Arquitectura

- [x] 
- [x] Servicios
- [ ] `.lean()` y proyecciones
- [ ] Índices
- [ ] Seed con modos
- [x] Backup/restore
- [x] OpenAPI + Swagger
- [x] Diagrama de arquitectura
- [x] Logs estructurados

### Etapa 6 — Operación

- [ ] Archivos de despliegue versionados
- [ ] OCI con PM2 y Nginx
- [ ] HTTPS y renovación
- [ ] CORS de producción
- [ ] Contraseñas reales
- [ ] Respaldos programados
- [ ] Rotación de logs
- [ ] Monitoreo del health check
- [ ] Reinicio probado

### Etapa 7 — Cierre

- [ ] README final con capturas
- [ ] Manual de usuario
- [ ] Manual de admin
- [ ] Guion de demo
- [ ] Video de respaldo
- [ ] Diapositivas
- [ ] Auditoría de secretos y datos
- [ ] `v1.0.0` y changelog

---

## 13. Métricas para saber si mejoró

| Métrica | Hoy | Meta |
| --- | --- | --- |
| Pruebas automatizadas | 0 | ≥ 25 backend + 10 frontend + 5 E2E |
| Cobertura backend (líneas) | 0 % | ≥ 75 % |
| Endpoints documentados | 9 en `api.http` | 100 % en OpenAPI |
| Lighthouse accesibilidad | Sin medir | ≥ 90 |
| Tiempo de demo | Sin guion | < 5 min |
| Tiempo de arranque desde cero | Manual | < 10 min con README |
| Hallazgos `npm audit` altos | Sin medir | 0 |
| URL pública | Ninguna | HTTPS estable |
