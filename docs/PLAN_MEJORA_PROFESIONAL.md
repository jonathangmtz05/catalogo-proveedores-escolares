# Plan de mejora profesional â€” CatÃ¡logo de Proveedores Escolares

> Documento de trabajo para llevar el proyecto del cumplimiento acadÃ©mico a un
> nivel profesional: producto completo, seguro, probado, documentado y
> desplegado. Complementa `PLAN_DE_PROGRAMACION.md` (fases del curso) y
> `PLAN_TECNICO.md` (decisiones ya aplicadas).

## 1. PropÃ³sito

El proyecto ya funciona de punta a punta: autenticaciÃ³n JWT, roles, CRUD,
filtros, ediciÃ³n, seed y documentaciÃ³n. Este plan responde a una pregunta
distinta: **Â¿quÃ© falta para que se vea y se comporte como un producto real?**

El objetivo no es agregar funciones porque sÃ­, sino cerrar brechas concretas en
cinco dimensiones:

1. **Producto**: que el usuario pueda buscar, paginar y administrar su informaciÃ³n.
2. **Seguridad**: que la API resista abuso, validaciÃ³n incorrecta y accesos indebidos.
3. **Calidad**: que los cambios se prueben solos y no dependan de revisar a mano.
4. **Experiencia**: que la interfaz se sienta cuidada en escritorio y mÃ³vil.
5. **OperaciÃ³n**: que se pueda publicar, actualizar y recuperar sin sustos.

---

## 2. RadiografÃ­a actual

### 2.1 Lo que ya estÃ¡ bien

| Ãrea | Estado actual |
| --- | --- |
| Stack | React 19 + Vite 8 + React Router 7; Express 5 + Mongoose 9 + MongoDB |
| AutenticaciÃ³n | Registro, login, `/auth/me`, JWT con vigencia y roles `usuario`/`admin` |
| AutorizaciÃ³n | Rutas protegidas en frontend y backend; borrado solo admin |
| CRUD | Alta, listado, ficha, ediciÃ³n y eliminaciÃ³n de proveedores |
| Filtros | `municipio`, `giro` y `q` en backend; municipio y giro en la URL del frontend |
| Datos | Modelo con validaciones, enums e Ã­ndice `municipio + giro` |
| Contrato API | Respuestas `{ success, data }` y errores `{ success, message, errors? }` |
| Resiliencia | Health check real, cierre ordenado, API arranca sin MongoDB |
| PresentaciÃ³n | Home, listado, ficha, formularios, 404, estados de carga/error/vacÃ­o |
| Datos demo | `seed.js` idempotente con 10 proveedores y 2 usuarios |
| DocumentaciÃ³n | README, plan tÃ©cnico, plan por fases, `api.http` y guÃ­a OCI |
| VerificaciÃ³n | Flujos probados en navegador y 22 casos de API ejecutados |

### 2.2 Brechas detectadas

| # | DimensiÃ³n | SituaciÃ³n actual | Riesgo / impacto | Mejora propuesta | Prioridad |
| --- | --- | --- | --- | --- | --- |
| 1 | AutorizaciÃ³n | Cualquier usuario autenticado puede editar **cualquier** proveedor (`PUT` solo usa `protect`) | Un usuario puede alterar datos ajenos | Campo `creadoPor`; editar solo el dueÃ±o o un admin | Alta |
| 2 | Seguridad | Sin `helmet`, sin rate limit, sin sanitizaciÃ³n de entrada | Fuerza bruta, XSS/inyecciÃ³n, headers dÃ©biles | `helmet`, `express-rate-limit`, validaciÃ³n con Zod | Alta |
| 3 | BÃºsqueda | El backend soporta `q`, pero la interfaz no tiene buscador | FunciÃ³n invisible para el usuario | Buscador con debounce sincronizado a la URL | Alta |
| 4 | Escalabilidad | Listado sin paginaciÃ³n ni orden | Con 100+ registros la vista se vuelve pesada | `page`, `limit`, `total`, orden configurable | Alta |
| 5 | Pruebas | Solo pruebas manuales y scripts temporales | Cada cambio puede romper algo sin avisar | Vitest + Supertest + Playwright + CI | Alta |
| 6 | Despliegue | GuÃ­a OCI lista, pero sin instancia ni HTTPS | No hay URL pÃºblica para la demo | Desplegar con PM2, Nginx y Certbot | Alta |
| 7 | UX | `window.confirm`, sin toasts, sin skeletons, navbar mÃ³vil bÃ¡sica | PercepciÃ³n de prototipo | Modal, toasts, skeletons y menÃº mÃ³vil | Media |
| 8 | OrtografÃ­a | Textos sin acentos: â€œsesionâ€, â€œtelefonoâ€, â€œCatalogoâ€, â€œdireccionâ€ | Inconsistencia visible y poco profesional | Revisar todo el microcopy y datos | Media |
| 9 | ValidaciÃ³n | Reglas repartidas entre controladores, Mongoose y formularios | Reglas que se contradicen o se olvidan | Esquemas Zod compartidos por endpoint | Media |
| 10 | Modelo | Sin autor, sin borrado lÃ³gico, sin unicidad de proveedor | Duplicados y pÃ©rdida de trazabilidad | `creadoPor`, `actualizadoPor`, soft delete, Ã­ndice Ãºnico | Media |
| 11 | Contratos | `GIROS`, `MUNICIPIOS` y roles duplicados en backend y frontend | Se desincronizan con el tiempo | Carpeta `shared/` o generaciÃ³n desde una fuente | Media |
| 12 | Calidad | Backend sin lint ni formato; sin `.editorconfig` ni versiÃ³n de Node fija | Estilos mezclados y fallos por versiÃ³n | Oxlint + Prettier + `.nvmrc` + `engines` | Media |
| 13 | CI/CD | No hay pipeline; todo se valida a mano | Errores llegan a `main` | GitHub Actions con lint, test y build | Media |
| 14 | Observabilidad | Solo `morgan`; sin request ID ni errores centralizados | DifÃ­cil diagnosticar en producciÃ³n | Pino + request ID; Sentry opcional | Baja |
| 15 | Datos | Sin respaldos ni restauraciÃ³n probada | PÃ©rdida total ante un fallo | `mongodump` programado + simulacro de restore | Media |
| 16 | SEO | TÃ­tulo y descripciÃ³n estÃ¡ticos para todas las rutas | Fichas no se comparten bien | Metadatos por ruta + Open Graph | Baja |
| 17 | Accesibilidad | Hay `aria-label`, pero faltan `aria-live`, foco y skip link | Usuarios de teclado/lector con fricciÃ³n | AuditorÃ­a axe + navegaciÃ³n por teclado | Media |
| 18 | DocumentaciÃ³n | README sin capturas, integrantes, arquitectura ni demo | La rÃºbrica no ve el trabajo real | README final + manuales + guion de demo | Alta |
| 19 | Producto | Sin perfil, sin â€œmis proveedoresâ€, sin administraciÃ³n de usuarios | Roles existen, pero no se aprovechan | Perfil + â€œmis proveedoresâ€ + panel admin | Baja |
| 20 | Rendimiento | Un solo bundle de ~290 KB; sin compresiÃ³n ni cachÃ© | Carga inicial mejorable | Code splitting, `compression`, cache headers | Baja |

---

## 3. Principios rectores

1. **Primero lo que se ve y se califica**: bÃºsqueda, paginaciÃ³n, permisos,
   seguridad y despliegue antes que funciones exÃ³ticas.
2. **Nada se declara terminado sin prueba**: API, navegador y build.
3. **Una sola fuente de verdad**: catÃ¡logos y validaciones compartidos.
4. **Seguridad en el backend, comodidad en el frontend**: ocultar un botÃ³n no es
   proteger una ruta.
5. **Documentar mientras se construye**: capturas, decisiones y comandos al dÃ­a.
6. **Commits pequeÃ±os y verificables**, con mensajes `feat/fix/docs/test/chore`.

---

## 4. Tres rutas segÃºn el tiempo disponible

| Ruta | Tiempo estimado | QuÃ© incluye | Resultado |
| --- | --- | --- | --- |
| **A. Cierre sÃ³lido** | 2â€“3 dÃ­as | BÃºsqueda, paginaciÃ³n, permisos, seguridad bÃ¡sica, acentos, README y demo | Proyecto acadÃ©mico bien presentado |
| **B. Profesional** | 7â€“10 dÃ­as | Ruta A + pruebas automatizadas, CI, UX pulida, OpenAPI, respaldos y HTTPS | Producto defendible como portafolio |
| **C. Completa** | 12â€“15 dÃ­as | Ruta B + perfil, panel admin, subida de logo, Docker, monitoreo y PWA | Base lista para crecer |

La ruta recomendada para este proyecto es la **B**, ejecutada por etapas para no
romper lo que ya funciona.

---

## 5. Plan detallado por etapas

### Etapa 0 â€” Higiene y estÃ¡ndares

**Meta:** que todo el equipo (y cualquier revisor) trabaje con las mismas reglas.

- [x] Crear `.editorconfig` (UTF-8, LF, indentaciÃ³n de 2 espacios).
- [x] Crear `.nvmrc` con `22` y agregar `engines.node` en ambos `package.json`.
- [x] Instalar Oxlint y Prettier tambiÃ©n en `backend/`; scripts `lint`,
      `format` y `format:check` en ambos proyectos.
- [x] Agregar `package.json` raÃ­z con atajos:
      `dev:api`, `dev:web`, `lint`, `format`, `build`.
- [x] Agregar `LICENSE` (MIT) y `CHANGELOG.md` con formato Keep a Changelog.
- [x] Crear `CONTRIBUTING.md` con convenciÃ³n de ramas y commits.
- [x] Revisar acentos y microcopy en toda la interfaz:
      â€œsesiÃ³nâ€, â€œtelÃ©fonoâ€, â€œcatÃ¡logoâ€, â€œdirecciÃ³nâ€, â€œdescripciÃ³nâ€, â€œcÃ³moâ€,
      â€œestÃ¡â€, â€œmÃ¡sâ€, â€œaquÃ­â€.
- [x] Actualizar `PLAN_TECNICO.md`: quitar el â€œSiguiente faseâ€ obsoleto y
      enlazar este documento.

**Archivos:** `.editorconfig`, `.nvmrc`, `package.json`, `CONTRIBUTING.md`,
`LICENSE`, `CHANGELOG.md`, `frontend/src/**/*.jsx`, `backend/package.json`.

**Criterio de aceptaciÃ³n:** `npm run lint` pasa en ambos proyectos; no quedan
textos sin acentos en la UI; el README explica cÃ³mo contribuir.

**Esfuerzo:** 4â€“6 horas.

---

### Etapa 1 â€” Producto completo

**Meta:** que el directorio se comporte como una aplicaciÃ³n real, no como una
demo de 10 registros.

#### 1.1 Buscador visible

- [x] Agregar campo de bÃºsqueda en `ProveedoresList.jsx`.
- [x] Sincronizar `q` con la URL (`?q=...`).
- [x] Debounce de 300â€“400 ms para no disparar una peticiÃ³n por tecla.
- [x] BotÃ³n â€œLimpiarâ€ que borre bÃºsqueda y filtros.
- [x] Mostrar el tÃ©rmino activo en el resumen de resultados.

#### 1.2 PaginaciÃ³n y orden

- [x] Backend: aceptar `page` (mÃ­nimo 1) y `limit` (1â€“50, default 12).
- [x] Backend: devolver `data`, `total`, `page`, `pages` y `limit`.
- [x] Backend: aceptar `sort=nombre|-nombre|recientes|antiguos`.
- [x] Frontend: controles â€œAnterior / Siguienteâ€ y â€œPÃ¡gina X de Yâ€.
- [x] Conservar filtros, bÃºsqueda y orden al cambiar de pÃ¡gina.
- [x] Volver a la pÃ¡gina 1 cuando cambie un filtro.

#### 1.3 Propiedad de los proveedores

- [x] Agregar `creadoPor` (ref `User`) y `actualizadoPor` al modelo.
- [x] En `POST`, guardar `req.user._id` como autor.
- [x] En `PUT`, permitir solo al dueÃ±o o a un admin.
- [x] En el frontend, mostrar â€œEditarâ€ solo al dueÃ±o o admin.
- [x] Crear vista â€œMis proveedoresâ€ (`/mis-proveedores`) para usuarios
      autenticados.
- [x] Mostrar â€œÃšltima actualizaciÃ³nâ€ en la ficha.

#### 1.4 Duplicados y feedback

- [x] Ãndice Ãºnico `{ nombreEmpresa, municipio }` con mensaje claro `409`.
- [x] Reemplazar `window.confirm` por un modal accesible.
- [x] Agregar sistema de toasts para Ã©xito y error.
- [x] Mostrar skeletons de tarjetas y ficha en lugar de solo un spinner.

#### 1.5 Perfil y administraciÃ³n (opcional dentro de esta etapa)

- [ ] PÃ¡gina `/perfil`: cambiar nombre y contraseÃ±a.
- [ ] Endpoint `PUT /api/auth/me` y `PUT /api/auth/password`.
- [ ] Panel `/admin/usuarios`: listar usuarios, cambiar rol, eliminar cuenta.
- [ ] Proteger el panel con `ProtectedRoute adminOnly`.

**Archivos:** `backend/src/models/Proveedor.js`,
`backend/src/controllers/proveedorController.js`,
`backend/src/routes/proveedorRoutes.js`, `frontend/src/pages/ProveedoresList.jsx`,
`frontend/src/pages/ProveedorDetail.jsx`, `frontend/src/pages/ProveedorForm.jsx`,
`frontend/src/services/api.js`, `frontend/src/App.jsx`.

**Criterio de aceptaciÃ³n:** se puede buscar â€œpapelerÃ­aâ€ y ver resultados;
paginar conserva filtros; un usuario no puede editar un proveedor ajeno; un
admin sÃ­; los duplicados devuelven un mensaje entendible.

**Esfuerzo:** 1.5â€“2 dÃ­as.

---

### Etapa 2 â€” Seguridad y robustez

**Meta:** que la API no dependa de que el cliente se porte bien.

- [x] `helmet()` con CSP razonable para una SPA.
- [x] `express-rate-limit`:
      - `/api/auth/login` y `/api/auth/register`: 10 intentos / 15 min.
      - API general: 300 solicitudes / 15 min.
- [x] `compression()` para respuestas JSON.
- [x] ValidaciÃ³n con Zod:
      - `registerSchema`, `loginSchema`, `proveedorSchema`,
        `proveedorUpdateSchema`, `filtrosSchema` (`backend/src/validation/schemas.js`).
      - Mapear `ZodError` al contrato `{ success: false, message, errors }`.
- [x] ContraseÃ±a: 8â€“72 caracteres, al menos una letra y un nÃºmero.
- [x] ConfirmaciÃ³n de contraseÃ±a en el registro del frontend.
- [x] JWT con `issuer` y `audience`; validar ambos al verificar.
- [x] Invalidar sesiones al cambiar contraseÃ±a (`passwordChangedAt`).
- [x] Rechazar claves peligrosas (`$`, `.`) en el body.
- [x] `seed`: negarse a correr con `NODE_ENV=production` salvo
      `SEED_ALLOW_PROD=true`; exigir contraseÃ±as personalizadas.
- [x] `npm audit` sin vulnerabilidades altas; Dependabot activado.
- [x] Documentar el riesgo de guardar el token en `localStorage` y la
      alternativa con cookies `httpOnly` (nivel avanzado).

**Criterio de aceptaciÃ³n:** pruebas de login masivo devuelven `429`; un body con
campos invÃ¡lidos devuelve `400` con errores por campo; los headers incluyen
`Content-Security-Policy`, `X-Content-Type-Options` y `X-Frame-Options`.

**Esfuerzo:** 1â€“1.5 dÃ­as.

---

### Etapa 3 â€” Pruebas automatizadas y CI

**Meta:** que un cambio roto se detecte sin abrir el navegador.

#### 3.1 Backend

- [x] Instalar `vitest` y `supertest`. Las pruebas usan una base real aislada
      (`proveedores_test`); en CI se levanta MongoDB 8 como servicio, asÃ­ que no
      hace falta `mongodb-memory-server`.
- [x] Probar:
      - health `200` y `503`;
      - registro, duplicado, contraseÃ±a dÃ©bil y correo invÃ¡lido;
      - login correcto, incorrecto y sin campos;
      - `/auth/me` con token, sin token y token invÃ¡lido;
      - listado, filtros, bÃºsqueda, paginaciÃ³n y orden;
      - alta, ediciÃ³n, borrado; permisos de dueÃ±o/admin;
      - `404` de proveedor y de ruta;
      - validaciones de Mongoose y contrato de errores.
- [x] Separar pruebas en `backend/tests/` con helpers de login y datos.

#### 3.2 Frontend

- [x] Vitest + React Testing Library (`frontend/tests/`).
- [x] Probar `AuthContext`, `ProtectedRoute`, validaciones de
      `ProveedorForm`, filtros de `ProveedoresList`, `Login`, `Register` y el
      cliente HTTP.
- [x] Playwright para 5 flujos E2E (`frontend/e2e/`):
      registro â†’ alta â†’ ficha â†’ ediciÃ³n â†’ borrado admin;
      login fallido; ruta protegida; filtros; sesiÃ³n persistente.

#### 3.3 CI

- [x] Extender `.github/workflows/ci.yml`:
      - Node 22, cachÃ© de npm;
      - `npm ci`, lint, `format:check`, pruebas y build en frontend;
      - lint, `format:check` y tests con cobertura en backend;
      - job E2E con MongoDB 8 y Chromium de Playwright;
      - artefactos de cobertura y del reporte Playwright.
- [ ] Proteger la rama `main`/`jonycopia` con CI obligatorio (requiere
      configurarlo en la interfaz de GitHub).
- [x] Meta de cobertura: â‰¥ 75 % en controladores y middleware crÃ­ticos
      (umbrales en `backend/vitest.config.js`).

**Criterio de aceptaciÃ³n:** un PR con un fallo intencional no pasa CI; el
reporte de cobertura se descarga desde Actions.

**Resultado:** 85 pruebas de backend (93.3 % de lÃ­neas), 35 de frontend y 5
flujos E2E. Los E2E levantan una API en el puerto 4100 y Vite en 5174 sobre una
base `proveedores_e2e` que se recrea y siembra antes de cada corrida, de modo
que nunca tocan la base de desarrollo.

**Esfuerzo:** 1.5â€“2 dÃ­as.

---

### Etapa 4 â€” UX/UI profesional

**Meta:** que la aplicaciÃ³n se sienta cuidada y accesible.

- [x] Definir tokens de diseÃ±o en `index.css`: color, espaciado, radios,
      sombras y tipografÃ­a.
- [x] Extraer primitivas reutilizables en `src/components/ui/`:
      `Button`, `FormField`, `Alert`, `Badge`, `Card`, `Modal`, `Pagination` y
      `EmptyState`. Los `Skeleton` siguen en `components/Skeletons.jsx`.
- [x] Toasts con `role="status"` y `aria-live="polite"`.
- [x] Modal de confirmaciÃ³n con foco atrapado y cierre con `Escape`.
- [x] Skeletons en listado y ficha.
- [x] MenÃº mÃ³vil (hamburguesa) con `aria-expanded`, foco y cierre al navegar.
- [x] Revisar 360 px, 768 px y 1280 px con una prueba de desbordes.
- [x] Accesibilidad:
      - skip link â€œSaltar al contenidoâ€;
      - `:focus-visible` visible;
      - errores con `aria-describedby` y `aria-live`;
      - contraste AA;
      - `prefers-reduced-motion`.
- [x] Metadatos por ruta (tÃ­tulo y descripciÃ³n) y Open Graph.
- [x] Formatear telÃ©fonos y fechas con `Intl` (`es-MX`).
- [x] Enlace de WhatsApp (`https://wa.me/52...`) en la ficha.
- [x] Revisar ortografÃ­a y consistencia de todo el texto.

**Criterio de aceptaciÃ³n:** axe sin errores crÃ­ticos; navegaciÃ³n completa con
teclado; Lighthouse â‰¥ 90 en accesibilidad y buenas prÃ¡cticas; capturas mÃ³viles
sin desbordes.

**Resultado:** 8 pruebas de axe sobre las vistas pÃºblicas, ficha y menÃº mÃ³vil,
sin hallazgos graves; 3 pruebas de desbordes a 360, 768 y 1280 px; skip link y
trampa de foco cubiertos con pruebas de componentes y E2E. Queda pendiente
registrar la mediciÃ³n de Lighthouse cuando se publique el sitio.

**Esfuerzo:** 1.5â€“2 dÃ­as.

---

### Etapa 5 â€” Arquitectura y datos

**Meta:** que el cÃ³digo y la base soporten el crecimiento sin reescrituras.

- [x] Mover `GIROS`, `MUNICIPIOS`, `ROLES`, `EMAIL_REGEX` y
      `TELEFONO_REGEX` a `shared/` (o generarlos desde un solo archivo).
- [x] Separar controladores de servicios (`services/proveedoresService.js`).
- [x] Usar `.lean()` y proyecciones en listados.
- [x] Ãndices:
      - texto en `nombreEmpresa`, `descripcion` y `nombreContacto`;
      - `{ municipio: 1, giro: 1 }` (ya existe);
      - `{ creadoPor: 1 }` y `{ createdAt: -1 }`.
- [x] Seed con modos `--demo` y `--reset`; datos base separados de datos demo.
- [x] Script `npm run backup` con `mongodump` y `npm run restore`.
- [x] Documento `docs/ARQUITECTURA.md` con diagrama Mermaid y flujo de datos.
- [x] OpenAPI 3.1 + Swagger UI en `/api/docs` (deshabilitado en producciÃ³n salvo `EXPOSE_DOCS=true`).
- [x] Logs con `pino` y `request-id` (Sentry opcional, pendiente).

**Criterio de aceptaciÃ³n:** `EXPLAIN` del listado usa Ã­ndice; Swagger documenta
todos los endpoints; un respaldo se restaura en una base temporal sin errores.

**Esfuerzo:** 1â€“1.5 dÃ­as.

---

### Etapa 6 â€” Despliegue y operaciÃ³n

**Meta:** que exista una URL pÃºblica estable y un procedimiento de actualizaciÃ³n.

- [x] Versionar los archivos de despliegue:
      - `deploy/nginx.conf`;
      - `ecosystem.config.cjs`;
      - `.env.production.example`;
      - `deploy/README.md`.
- [ ] OCI: Ubuntu 24.04, Node 22, MongoDB 8, PM2 y Nginx.
- [ ] Abrir solo `22` (IP propia), `80` y `443`.
- [ ] Dominio + HTTPS con Certbot (o Caddy) y renovaciÃ³n automÃ¡tica.
- [ ] `CORS_ORIGIN` con el dominio real; `JWT_SECRET` nuevo y largo.
- [ ] Seed con contraseÃ±as personalizadas; no dejar credenciales demo.
- [ ] Respaldos diarios con `mongodump` y retenciÃ³n de 7 dÃ­as.
- [ ] `pm2-logrotate` y rotaciÃ³n de logs de Nginx.
- [ ] Monitoreo externo del health check (UptimeRobot o similar).
- [ ] Probar reinicio completo de la instancia.
- [ ] Opcional: `docker-compose.yml` para paridad local/producciÃ³n.

**Criterio de aceptaciÃ³n:** `https://dominio/api/health` responde `200`;
recargar `/proveedores` no da `404`; tras reiniciar la instancia todo vuelve
solo; SSL Labs â‰¥ A.

**Esfuerzo:** 1â€“2 dÃ­as + tiempo de la instancia.

---

### Etapa 7 â€” DocumentaciÃ³n y demo

**Meta:** que cualquier persona entienda, ejecute y evalÃºe el proyecto sin ayuda.

- [x] README final con (base):
      - badges (build, licencia, Node);
      - integrantes y tabla de aportaciones;
      - capturas o GIF de las vistas principales;
      - diagrama de arquitectura;
      - instalaciÃ³n local paso a paso;
      - variables de entorno;
      - credenciales demo;
      - tabla de endpoints;
      - scripts;
      - despliegue y redeploy;
      - soluciÃ³n de problemas;
      - licencia.
- [x] `docs/MANUAL_USUARIO.md`: buscar, filtrar, registrarse, publicar y editar.
- [x] `docs/MANUAL_ADMIN.md`: borrar proveedores, moderar y administrar usuarios.
- [x] `docs/DEMO.md`: guion cronometrado de menos de 5 minutos con datos exactos
      y plan B si falla internet.
- [ ] Video de respaldo de la demo (manual).
- [ ] Esquema de diapositivas: problema, usuarios, soluciÃ³n, arquitectura,
      demo, seguridad, despliegue, aprendizajes.
- [ ] AuditorÃ­a final:
      - sin secretos en Git (`git log -p | Select-String JWT_SECRET`);
      - sin `console.log` de depuraciÃ³n;
      - sin TODOs sin dueÃ±o;
      - sin datos de prueba;
      - `npm audit` limpio;
      - Ã¡rbol de trabajo limpio;
      - PDF del plan fuera de Git hasta autorizaciÃ³n.
- [ ] Etiqueta `v1.0.0` y `CHANGELOG.md` actualizado.

**Criterio de aceptaciÃ³n:** un clon nuevo sigue el README y queda funcionando en
menos de 10 minutos; la demo se completa en menos de 5 minutos.

**Esfuerzo:** 1 dÃ­a.

---

## 6. Backlog priorizado (MoSCoW)

### Must â€” sin esto no se considera profesional

| Tarea | Etapa | Esfuerzo |
| --- | --- | --- |
| Buscador `q` en la interfaz | 1 | 3 h |
| PaginaciÃ³n y orden | 1 | 5 h |
| Propiedad de proveedores + permisos | 1 | 4 h |
| Helmet, rate limit y compresiÃ³n | 2 | 3 h |
| ValidaciÃ³n con Zod | 2 | 4 h |
| Pruebas backend de flujos crÃ­ticos | 3 | 8 h |
| CI con lint, test y build | 3 | 3 h |
| Acentos, toasts, modal y skeletons | 4 | 6 h |
| OpenAPI o `api.http` completo | 5 | 4 h |
| Despliegue OCI + HTTPS | 6 | 8 h |
| README final, manuales y demo | 7 | 6 h |

### Should â€” eleva mucho la percepciÃ³n de calidad

| Tarea | Etapa | Esfuerzo |
| --- | --- | --- |
| â€œMis proveedoresâ€ | 1 | 3 h |
| Perfil y cambio de contraseÃ±a | 1 | 4 h |
| Panel de usuarios para admin | 1 | 5 h |
| Pruebas frontend + Playwright | 3 | 8 h |
| Skeletons y diseÃ±o de componentes | 4 | 6 h |
| Metadatos por ruta y Open Graph | 4 | 3 h |
| Respaldos y restore probado | 5/6 | 3 h |
| Logs estructurados y request ID | 5 | 3 h |

### Could â€” diferenciadores

| Tarea | Etapa | Esfuerzo |
| --- | --- | --- |
| Subida de logo del proveedor | 4 | 6 h |
| Exportar proveedores a CSV | 5 | 3 h |
| Docker Compose | 6 | 5 h |
| PWA instalable | 7 | 4 h |
| Cookies `httpOnly` + CSRF | 2 | 8 h |
| Sentry / monitoreo de errores | 5 | 3 h |
| Notificaciones por correo | 7 | 6 h |

### Won't â€” fuera de alcance por ahora

- Pagos, mapas interactivos, chat en tiempo real, multi-tenant, aplicaciÃ³n mÃ³vil
  nativa, i18n multilingÃ¼e.

---

## 7. Calendario sugerido

### Ruta B â€” 3 sprints de 3 dÃ­as

| Sprint | DÃ­as | Entregable |
| --- | --- | --- |
| **Sprint 1 â€” Producto y base** | 1â€“3 | Etapa 0 + bÃºsqueda, paginaciÃ³n, permisos, toasts y acentos |
| **Sprint 2 â€” Calidad y seguridad** | 4â€“6 | Helmet, rate limit, Zod, pruebas backend, CI y OpenAPI |
| **Sprint 3 â€” Cierre** | 7â€“9 | UX/accesibilidad, despliegue con HTTPS, README, manuales y demo |

### Si solo hay 48 horas

1. Buscador `q` + paginaciÃ³n (6 h).
2. Propiedad de proveedores + permisos (4 h).
3. Helmet + rate limit + Zod bÃ¡sico (5 h).
4. Pruebas backend de auth y CRUD + CI (8 h).
5. Acentos + toasts + modal (4 h).
6. Despliegue + HTTPS + README con capturas + demo (10 h).

Total: ~37 h de trabajo efectivo.

---

## 8. Definition of Done (por historia)

Una tarea se considera terminada solo si cumple:

- [ ] CÃ³digo con lint y build sin errores ni warnings.
- [ ] Prueba automatizada o caso manual documentado.
- [ ] Caso feliz y al menos un caso de error verificados.
- [ ] Sin secretos ni datos de prueba en el diff.
- [ ] DocumentaciÃ³n o comentario actualizado si cambia el contrato.
- [ ] Responsive y accesible en la vista afectada.
- [ ] Commit pequeÃ±o con mensaje convencional.
- [ ] `git status` limpio y rama sincronizada.

### Quality gates del repositorio

| Gate | Comando | CuÃ¡ndo |
| --- | --- | --- |
| Lint backend | `npm --prefix backend run lint` | Antes de commit |
| Lint frontend | `npm --prefix frontend run lint` | Antes de commit |
| Tests backend | `npm --prefix backend test` | Antes de push |
| Tests frontend | `npm --prefix frontend test` | Antes de push |
| Build | `npm --prefix frontend run build` | Antes de push |
| AuditorÃ­a | `npm audit --omit=dev` | Semanal |
| E2E | `npm --prefix frontend run test:e2e` | Antes de demo |

---

## 9. Matriz de riesgos

| Riesgo | Probabilidad | Impacto | MitigaciÃ³n |
| --- | --- | --- | --- |
| No conseguir instancia OCI gratuita | Media | Alto | Intentar otra regiÃ³n; plan B con MongoDB Atlas + Render/Railway y documentarlo |
| Micro instancia sin memoria suficiente | Media | Medio | Swap de 1 GB o MongoDB Atlas gratuito |
| Fuga de secretos en Git | Baja | Alto | `.env` ignorado, rotar `JWT_SECRET`, revisar historial antes de publicar |
| Romper auth al refactorizar | Media | Alto | Pruebas antes del refactor; commits pequeÃ±os |
| Tiempo insuficiente | Alta | Alto | Ruta A primero; etapas 0â€“2 y 7 son irreductibles |
| Scope creep | Alta | Medio | Congelar â€œCouldâ€ hasta terminar â€œMustâ€ |
| PÃ©rdida de datos | Baja | Alto | `mongodump` antes de cada cambio de modelo y restore probado |
| Token en `localStorage` comprometido por XSS | Baja | Alto | CSP, sanitizaciÃ³n y, si hay tiempo, cookies `httpOnly` |

---

## 10. Entregables finales

1. AplicaciÃ³n pÃºblica con HTTPS y health check verde.
2. Repositorio limpio, con CI en verde y etiqueta `v1.0.0`.
3. README con capturas, arquitectura, credenciales demo y guÃ­a de despliegue.
4. Manual de usuario y manual de administrador.
5. ColecciÃ³n `docs/api.http` + OpenAPI/Swagger.
6. SuÃ­te de pruebas backend, frontend y E2E.
7. Guion de demo de menos de 5 minutos y video de respaldo.
8. Respaldo de base de datos y procedimiento de restauraciÃ³n.
9. Tabla de aportaciones del equipo y diapositivas.

---

## 11. Primeros 10 pasos concretos

1. Crear la rama `mejora-profesional` desde `jonycopia`.
2. Agregar `.editorconfig`, `.nvmrc`, `LICENSE`, `CONTRIBUTING.md` y
   `CHANGELOG.md`.
3. Configurar Oxlint + Prettier en backend y scripts raÃ­z.
4. Corregir acentos y microcopy en toda la interfaz.
5. Implementar el buscador `q` con debounce y URL.
6. Implementar paginaciÃ³n y orden en backend y frontend.
7. Agregar `creadoPor` y reglas de ediciÃ³n por dueÃ±o/admin.
8. Instalar Helmet, rate limit, compresiÃ³n y Zod.
9. Montar Vitest + Supertest y el primer bloque de pruebas de auth.
10. Crear el workflow de GitHub Actions y dejar CI en verde.

---

## 12. Checklist de seguimiento

### Etapa 0 â€” Higiene

- [x] `.editorconfig`
- [x] `.nvmrc` y `engines`
- [x] Lint y formato en backend
- [x] Scripts raÃ­z
- [x] `LICENSE`, `CONTRIBUTING.md`, `CHANGELOG.md`
- [x] Acentos corregidos
- [x] `PLAN_TECNICO.md` actualizado

### Etapa 1 â€” Producto

- [x] Buscador `q`
- [x] PaginaciÃ³n
- [x] Orden
- [x] `creadoPor` y permisos de ediciÃ³n
- [x] "Mis proveedores"
- [x] Duplicados controlados
- [x] Toasts y modal
- [x] Skeletons
- [ ] Perfil (opcional)
- [ ] Panel admin (opcional)

### Etapa 2 â€” Seguridad

- [x] Helmet
- [x] Rate limit
- [x] CompresiÃ³n
- [x] Zod
- [x] PolÃ­tica de contraseÃ±a
- [x] JWT con issuer/audience
- [x] InvalidaciÃ³n por cambio de contraseÃ±a
- [x] Seed protegido en producciÃ³n
- [x] `npm audit` limpio

### Etapa 3 â€” Calidad

- [x] Vitest + Supertest
- [x] Pruebas de auth
- [x] Pruebas de proveedores
- [x] Pruebas de permisos
- [x] Vitest + RTL
- [x] Playwright E2E
- [x] GitHub Actions
- [x] Cobertura â‰¥ 75 %

### Etapa 4 â€” UX

- [x] Tokens de diseÃ±o
- [x] Componentes base
- [x] Toasts accesibles
- [x] Modal accesible
- [x] MenÃº mÃ³vil
- [x] Skip link
- [x] `aria-live` y foco
- [x] Metadatos por ruta
- [x] Formatos `Intl`
- [x] axe sin errores graves; Lighthouse pendiente al publicar

### Etapa 5 â€” Arquitectura

- [x] 
- [x] Servicios
- [ ] `.lean()` y proyecciones
- [ ] Ãndices
- [ ] Seed con modos
- [x] Backup/restore
- [x] OpenAPI + Swagger
- [x] Diagrama de arquitectura
- [x] Logs estructurados

### Etapa 6 â€” OperaciÃ³n

- [ ] Archivos de despliegue versionados
- [ ] OCI con PM2 y Nginx
- [ ] HTTPS y renovaciÃ³n
- [ ] CORS de producciÃ³n
- [ ] ContraseÃ±as reales
- [ ] Respaldos programados
- [ ] RotaciÃ³n de logs
- [ ] Monitoreo del health check
- [ ] Reinicio probado

### Etapa 7 â€” Cierre

- [ ] README final con capturas
- [ ] Manual de usuario
- [ ] Manual de admin
- [ ] Guion de demo
- [ ] Video de respaldo
- [ ] Diapositivas
- [ ] AuditorÃ­a de secretos y datos
- [ ] `v1.0.0` y changelog

---

## 13. MÃ©tricas para saber si mejorÃ³

| MÃ©trica | Hoy | Meta |
| --- | --- | --- |
| Pruebas automatizadas | 0 | â‰¥ 25 backend + 10 frontend + 5 E2E |
| Cobertura backend (lÃ­neas) | 0 % | â‰¥ 75 % |
| Endpoints documentados | 9 en `api.http` | 100 % en OpenAPI |
| Lighthouse accesibilidad | Sin medir | â‰¥ 90 |
| Tiempo de demo | Sin guion | < 5 min |
| Tiempo de arranque desde cero | Manual | < 10 min con README |
| Hallazgos `npm audit` altos | Sin medir | 0 |
| URL pÃºblica | Ninguna | HTTPS estable |



