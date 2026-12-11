# Plan de programación paso a paso — Catálogo de Proveedores Escolares

Este documento convierte el plan de 5 días en una secuencia de trabajo verificable.
Cada paso termina con una prueba concreta: si la prueba falla, no se avanza al
siguiente paso.

## Estado de partida

- Rama de trabajo: `jonycopia`
- Fase 1 completada en el commit `7a3bc1b`
- MongoDB 9.0.9 instalado como servicio automático en `127.0.0.1:27017`
- Backend en `http://localhost:4000`, frontend en `http://127.0.0.1:5173`
- `GET /api/health` responde `200` con `db: "connected"`
- El PDF del plan sigue fuera de Git

## Reglas para no cometer errores

1. **Un cambio a la vez.** Primero backend y prueba con `Invoke-RestMethod` o
   `curl.exe`; después frontend.
2. **No avanzar con errores abiertos.** Si un endpoint falla, se corrige antes
   de tocar la interfaz.
3. **En esta PC usa `npm.cmd`**, no `npm`, porque PowerShell bloquea `npm.ps1`.
4. **Nunca versionar** `.env`, `node_modules/` ni `dist/`.
5. **Mantener sincronizados los catálogos** de giros y municipios entre
   `backend/src/models/Proveedor.js` y `frontend/src/constants.js`.
6. **No cambiar el contrato de respuestas** a mitad de una fase:
   - Éxito: `{ success: true, data: ... }`
   - Error: `{ success: false, message, errors? }`
7. **Reiniciar Vite** después de cambiar `.env`; las variables `VITE_*` se leen
   al arrancar.
8. **Escapar el texto de búsqueda** (`q`) antes de usarlo en una regex.
9. **Probar siempre el caso feliz y el caso de error** (ID inválido, sin token,
   rol incorrecto, campos vacíos).
10. **Commit al final de cada subfase verde.** Mensajes con prefijo
    `feat(fase-N):`, `fix(fase-N):` o `docs(fase-N):`.
11. **No agregar funcionalidades fuera de la rúbrica** hasta terminar las fases
    obligatorias; evita retrabajos y dependencias innecesarias.
12. **No cambiar el contrato de `src/services/api.js`** sin actualizar todas las
    páginas que lo consumen.

## Mapa general

| Fase | Objetivo | Entregable verificable |
| --- | --- | --- |
| 2 | CRUD y consultas | Listar, filtrar, crear y ver ficha desde el navegador |
| 3 | Autenticación y roles | Registro, login, alta autenticada y borrado solo admin |
| 4 | Extras y OCI | Seed, edición, colección de API y app pública en OCI |
| 5 | Cierre | README final, auditoría y demo de 5 minutos |

---

# Fase 2 — CRUD, filtros y vistas de consulta

**Meta:** datos reales en MongoDB visibles desde React.

## Paso 2.1 — Modelo `Proveedor`

Archivo: `backend/src/models/Proveedor.js`

1. Crear el esquema con `timestamps: true` y `collection: 'proveedores'`.
2. Campos y reglas:

| Campo | Regla |
| --- | --- |
| `nombreEmpresa` | requerido, `trim`, `minlength: 3`, `maxlength: 120` |
| `giro` | requerido, enum de 6 giros |
| `municipio` | requerido, enum de 4 municipios |
| `nombreContacto` | requerido, `trim` |
| `telefono` | requerido, regex `/^\d{10}$/` |
| `emailContacto` | requerido, `trim`, `lowercase`, regex de correo |
| `direccion` | requerido, `trim` |
| `descripcion` | opcional, `maxlength: 500` |

3. Agregar índice compuesto:
   `ProveedorSchema.index({ municipio: 1, giro: 1 })`.
4. Exportar `Proveedor` con `export default mongoose.model('Proveedor', ProveedorSchema)`.

**Prueba:** reiniciar el backend y confirmar que no hay errores de importación.

```powershell
cd backend
npm.cmd run dev
```

## Paso 2.2 — Controladores de proveedores

Archivo: `backend/src/controllers/proveedorController.js`

Implementar en este orden:

1. `obtenerProveedores`
   - Leer `municipio`, `giro` y `q` de `req.query`.
   - Construir `filtro = {}` solo con valores presentes.
   - Validar que `municipio` y `giro` pertenezcan a los enums; si no, responder
     `400` con mensaje claro.
   - Para `q`: `trim`, máximo 80 caracteres y escapar caracteres especiales.
   - Buscar con `$or` sobre `nombreEmpresa`, `nombreContacto` y `descripcion`.
   - Ordenar por `nombreEmpresa` ascendente.
   - Responder `200` con `{ success: true, count, data }`.
2. `obtenerProveedorPorId`
   - Si el ID no existe: `404` con `{ success: false, message: 'Proveedor no encontrado' }`.
3. `crearProveedor`
   - Crear con `req.body` y responder `201` con `{ success: true, data }`.
4. `actualizarProveedor`
   - `findByIdAndUpdate` con `{ new: true, runValidators: true }`.
   - Si no existe: `404`.
5. `eliminarProveedor`
   - `findByIdAndDelete`; si no existe: `404`.
   - Responder `200` con `{ success: true, message: 'Proveedor eliminado' }`.

Usar `async/await`. En Express 5 los errores de promesas llegan al middleware
central; no hace falta `try/catch` en cada controlador.

## Paso 2.3 — Rutas de proveedores

Archivo: `backend/src/routes/proveedorRoutes.js`

```js
router.get('/', obtenerProveedores);
router.get('/:id', obtenerProveedorPorId);
router.post('/', crearProveedor);
router.put('/:id', actualizarProveedor);
router.delete('/:id', eliminarProveedor);
```

En esta fase `POST`, `PUT` y `DELETE` quedan temporalmente abiertos. En la
Fase 3 se protegen con `protect` y `adminOnly`.

**Prueba de cierre del backend:**

```powershell
# Crear
$body = @{
  nombreEmpresa = 'Papelería La Laguna'
  giro = 'Papelería'
  municipio = 'Torreón'
  nombreContacto = 'Ana Torres'
  telefono = '8711234567'
  emailContacto = 'ana@papelerialalaguna.mx'
  direccion = 'Av. Juárez 123, Centro'
  descripcion = 'Material didáctico y facturación.'
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/proveedores `
  -ContentType 'application/json' -Body $body

# Listar y filtrar
Invoke-RestMethod 'http://localhost:4000/api/proveedores'
Invoke-RestMethod 'http://localhost:4000/api/proveedores?municipio=Torre%C3%B3n&giro=Papeler%C3%ADa'
Invoke-RestMethod 'http://localhost:4000/api/proveedores?q=laguna'
```

Probar también:

- `GET /api/proveedores/000000000000000000000000` → `404`
- `GET /api/proveedores/no-es-un-id` → `400`
- `POST` sin `telefono` → `400` con `errors`
- `POST` con `giro: 'Otro'` → `400`

**Verificación en Compass:** conectar a
`mongodb://127.0.0.1:27017`, refrescar y confirmar la base
`proveedores_escolares` con la colección `proveedores`.

## Paso 2.4 — Listado en React

Archivos: `frontend/src/pages/ProveedoresList.jsx` y
`frontend/src/components/ProveedorCard.jsx`

1. Reemplazar el estado vacío de Fase 1 por una consulta real:

   ```js
   api.get(`/proveedores?${params}`)
   ```

2. Manejar tres estados explícitos:
   - `loading`: mensaje “Cargando proveedores...”.
   - `error`: mensaje con botón “Reintentar”.
   - lista vacía: “No se encontraron proveedores con esos filtros.”
3. Mantener los filtros sincronizados con la URL (`useSearchParams`).
4. Renderizar `ProveedorCard` con enlace a `/proveedores/:id`.
5. Cancelar o ignorar respuestas viejas al cambiar filtros rápido
   (`AbortController` o bandera `activo`).

## Paso 2.5 — Ficha de detalle

Archivo: `frontend/src/pages/ProveedorDetail.jsx`

1. Leer `id` con `useParams`.
2. Consumir `GET /api/proveedores/:id`.
3. Mostrar empresa, giro, municipio, contacto, teléfono, correo, dirección y
   descripción.
4. Manejar `loading`, `error` y `404`.
5. Agregar enlace de regreso al listado.

**Prueba de cierre de Fase 2:**

- [ ] Crear 3 proveedores de municipios distintos.
- [ ] Filtrar por municipio, por giro y por ambos.
- [ ] Buscar por texto con `q`.
- [ ] Abrir la ficha de cada proveedor.
- [ ] Ver los datos en Compass.
- [ ] `npm.cmd run lint` y `npm.cmd run build` sin errores.
- [ ] Commit: `feat(fase-2): CRUD, filtros y vistas de proveedores`.

---

# Fase 3 — Autenticación JWT, roles y alta

**Meta:** registro, login, alta autenticada y borrado exclusivo de admin.

## Paso 3.1 — Modelo `User`

Archivo: `backend/src/models/User.js`

1. Campos:
   - `nombre`: requerido, `trim`, mínimo 3.
   - `email`: requerido, único, `lowercase`, `trim`.
   - `password`: requerido, mínimo 8, `select: false`.
   - `rol`: enum `['usuario', 'admin']`, default `usuario`.
   - `timestamps: true`.
2. No guardar la contraseña en texto plano en ningún controlador.

## Paso 3.2 — Registro y login

Archivo: `backend/src/controllers/authController.js`

1. `register`
   - Validar campos.
   - Buscar si el correo ya existe; responder `409`.
   - `bcrypt.hash(password, 12)`.
   - Crear usuario.
   - Firmar JWT con `{ id, rol }` y `env.jwtExpiresIn`.
   - Responder `201` con `{ success: true, data: { token, user } }` sin password.
2. `login`
   - Buscar por email con `.select('+password')`.
   - Si no existe o la contraseña no coincide: `401` con mensaje genérico
     “Credenciales invalidas”.
   - Firmar JWT y responder `{ token, user }`.

## Paso 3.3 — Middlewares de seguridad

Archivo: `backend/src/middleware/authMiddleware.js`

1. `protect`
   - Leer `Authorization: Bearer <token>`.
   - Si falta o es inválido: `401`.
   - Verificar con `env.jwtSecret`.
   - Buscar el usuario por `id`; si no existe: `401`.
   - Adjuntar `req.user` sin password.
2. `adminOnly`
   - Si `req.user.rol !== 'admin'`: `403` con
     “No tienes permisos de administrador”.

## Paso 3.4 — Proteger rutas

Archivo: `backend/src/routes/proveedorRoutes.js`

```js
router.get('/', obtenerProveedores);
router.get('/:id', obtenerProveedorPorId);
router.post('/', protect, crearProveedor);
router.put('/:id', protect, actualizarProveedor);
router.delete('/:id', protect, adminOnly, eliminarProveedor);
```

Archivo: `backend/src/routes/authRoutes.js`

```js
router.post('/register', register);
router.post('/login', login);
```

**Prueba de backend:**

1. Registrar usuario normal.
2. Iniciar sesión y guardar el token.
3. `POST /api/proveedores` sin token → `401`.
4. `POST` con token de usuario → `201`.
5. `DELETE` con token de usuario → `403`.
6. Cambiar el rol a `admin` directamente en Compass o con el seed.
7. `DELETE` con token de admin → `200`.

## Paso 3.5 — Sesión en React

Archivos nuevos:
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/hooks/useAuth.js` (opcional)

1. Guardar `token` y `user` en `localStorage`.
2. Exponer `login`, `register`, `logout` y `user`.
3. Envolver `App` con `AuthProvider`.
4. Al iniciar, reconstruir la sesión desde `localStorage`.
5. `ProtectedRoute` debe usar `useAuth`, no leer el token directamente.

## Paso 3.6 — Pantallas de login y registro

Archivos: `frontend/src/pages/Login.jsx` y `Register.jsx`

1. Formularios controlados con estado para cada campo.
2. Validación en cliente:
   - campos vacíos,
   - correo válido,
   - contraseña mínimo 8.
3. Mostrar errores del servidor sin borrar lo escrito.
4. Deshabilitar el botón mientras se envía.
5. Al iniciar sesión, redirigir a `/` o a la ruta previa (`location.state.from`).

## Paso 3.7 — Alta de proveedores

Archivo: `frontend/src/pages/ProveedorForm.jsx`

1. Formulario controlado con los 8 campos.
2. Selects para `giro` y `municipio` usando `frontend/src/constants.js`.
3. Validaciones espejo del backend:
   - teléfono exactamente 10 dígitos,
   - correo válido,
   - mínimo 3 caracteres en empresa,
   - campos obligatorios.
4. Enviar `POST /api/proveedores` con token.
5. Mostrar errores por campo.
6. Al guardar, redirigir a la ficha creada.
7. Ruta protegida: `/proveedores/nuevo` dentro de `ProtectedRoute`.

## Paso 3.8 — UI según rol

1. `Navbar`: si hay sesión, mostrar nombre y botón “Salir”; si no, Login/Registro.
2. `ProveedoresList` y `ProveedorDetail`: mostrar “Eliminar” solo si
   `user?.rol === 'admin'`.
3. Confirmar antes de eliminar.
4. Tras eliminar, actualizar la lista o redirigir.
5. Recordar: ocultar el botón es solo UX; el backend ya valida el rol.

**Prueba de cierre de Fase 3:**

- [ ] Registro y login desde el navegador.
- [ ] Alta de proveedor autenticado.
- [ ] Usuario normal no ve “Eliminar”.
- [ ] Admin ve y ejecuta “Eliminar”.
- [ ] Recargar la página conserva la sesión.
- [ ] Logout limpia token y redirige.
- [ ] `npm.cmd run lint` y `npm.cmd run build`.
- [ ] Commit: `feat(fase-3): autenticacion JWT, roles y alta de proveedores`.

---

# Fase 4 — Seed, edición, documentación de API y despliegue OCI

**Meta:** aplicación completa, con datos de prueba y pública por HTTP.

## Paso 4.1 — Script `seed.js`

Archivo: `backend/src/seed.js`

1. Conectar con `MONGODB_URI`.
2. Crear 8–10 proveedores realistas de Torreón, Gómez Palacio y Lerdo.
3. Crear dos usuarios:
   - admin: `admin@lalaguna.mx`
   - usuario: `usuario@lalaguna.mx`
4. Hashear contraseñas con bcrypt.
5. Hacer el script idempotente:
   - buscar por `email` antes de crear usuarios,
   - buscar por `nombreEmpresa` antes de crear proveedores.
6. Al terminar, mostrar un resumen y cerrar la conexión.
7. Ejecutar: `npm.cmd run seed`.
8. Verificar en Compass que aparecen las colecciones `proveedores` y `users`.

> No usar contraseñas reales. Las credenciales de prueba se documentan en el
> README y se cambian si el repositorio será público.

## Paso 4.2 — Edición de proveedores

1. Backend: `PUT /api/proveedores/:id` ya existe y está protegido.
2. Frontend: ruta `/proveedores/:id/editar` protegida.
3. Reutilizar `ProveedorForm` en modo edición:
   - detectar `id` con `useParams`,
   - cargar datos con `GET`,
   - precargar el formulario,
   - enviar `PUT`,
   - redirigir a la ficha.
4. Agregar botón “Editar” en la ficha para usuarios autenticados.

## Paso 4.3 — Documentación de endpoints

1. Crear `docs/api.http` con una petición por endpoint.
2. Incluir variables `@baseUrl` y `@token`.
3. Alternativa válida para la rúbrica: exportar la colección de Thunder Client o
   Postman a `docs/`.
4. Probar cada petición del archivo antes de desplegar.

## Paso 4.4 — Preparación de OCI

1. Crear instancia Ubuntu 22.04/24.04 con IP pública.
2. En la Security List / NSG abrir:
   - `22/tcp` solo desde tu IP,
   - `80/tcp` desde `0.0.0.0/0`.
3. Conectar por SSH:

   ```bash
   ssh -i llave.key ubuntu@IP_PUBLICA
   ```

4. Instalar Node.js LTS, MongoDB Community, Git, PM2 y Nginx.
5. Habilitar MongoDB:

   ```bash
   sudo systemctl enable --now mongod
   sudo systemctl status mongod
   ```

## Paso 4.5 — Despliegue del backend

1. Clonar el repositorio en `/var/www/catalogo-proveedores`.
2. Crear `backend/.env` de producción:

   ```env
   NODE_ENV=production
   PORT=4000
   MONGODB_URI=mongodb://127.0.0.1:27017/proveedores_escolares
   JWT_SECRET=<clave_larga_distinta_a_la_local>
   JWT_EXPIRES_IN=1d
   CORS_ORIGIN=http://IP_PUBLICA
   ```

3. `npm ci --omit=dev` dentro de `backend/`.
4. Ejecutar `node src/seed.js`.
5. Arrancar con PM2:

   ```bash
   pm2 start src/server.js --name api-proveedores
   pm2 save
   pm2 startup
   ```

6. Verificar en el servidor:

   ```bash
   curl http://127.0.0.1:4000/api/health
   ```

## Paso 4.6 — Build y Nginx

1. En `frontend/.env` de producción: `VITE_API_URL=/api`.
2. `npm ci && npm run build`.
3. Configurar Nginx:

   ```nginx
   server {
     listen 80;
     server_name _;

     root /var/www/catalogo-proveedores/frontend/dist;
     index index.html;

     location / {
       try_files $uri /index.html;
     }

     location /api/ {
       proxy_pass http://127.0.0.1:4000/api/;
       proxy_http_version 1.1;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```

4. `sudo nginx -t` y `sudo systemctl reload nginx`.
5. Abrir `http://IP_PUBLICA` en modo incógnito.
6. Probar health, listado, login y alta desde la IP.

**Prueba de cierre de Fase 4:**

- [x] Seed idempotente ejecutado dos veces sin duplicados.
- [x] Edición funcional desde la UI.
- [x] `docs/api.http` con todos los endpoints.
- [ ] App accesible desde la IP pública. _(pendiente: requiere instancia OCI)_
- [ ] `pm2 status` muestra la API `online`. _(pendiente)_
- [ ] Nginx sirve React y redirige `/api`. _(pendiente)_
- [ ] Reinicio del servidor mantiene MongoDB, PM2 y Nginx activos. _(pendiente)_
- [x] Commit: `feat(fase-4): seed, edicion, documentacion y despliegue OCI`.

> La parte local de la Fase 4 está terminada y probada. El despliegue en OCI
> queda pendiente de contar con la IP pública y la llave SSH; la guía completa
> está en `docs/DESPLIEGUE_OCI.md`.

---

# Fase 5 — Documentación final y demo

**Meta:** cumplir la rúbrica y ensayar la presentación.

## Paso 5.1 — README definitivo

Incluir:

1. Título y número de proyecto.
2. Nombres de los dos integrantes y tabla de aportaciones.
3. Requisitos e instalación local paso a paso.
4. Variables de entorno (sin secretos).
5. Guía de despliegue y redeploy en OCI.
6. Tabla de endpoints: método, ruta, autenticación y descripción.
7. Credenciales de prueba (entregadas por el canal privado del profesor).
8. Capturas opcionales de la app.

## Paso 5.2 — Auditoría pre-entrega

```powershell
git ls-files | Select-String -Pattern '\.env$|node_modules|dist/'
```

El comando no debe devolver resultados.

Revisar también:

- [ ] `.env.example` sin secretos reales.
- [ ] `README.md` con guía local y OCI.
- [ ] `GET /api/health` en producción.
- [ ] Login, alta, edición y eliminación desde incógnito.
- [ ] Usuario normal no puede borrar ni por API (`403`).
- [ ] Admin sí puede borrar.
- [ ] La app carga desde la IP pública sin errores de consola.

## Paso 5.3 — Ensayo cronometrado

| Tiempo | Responsable | Acción |
| --- | --- | --- |
| 0:00–0:45 | Integrante B | Inicio desde la IP pública y objetivo del catálogo |
| 0:45–1:30 | Integrante B | Filtros por municipio/giro y ficha de detalle |
| 1:30–2:30 | Integrante A | Registro/login y alta con validaciones |
| 2:30–3:15 | Integrante A | Evidencia de que usuario normal no puede eliminar |
| 3:15–4:10 | Integrante B | Login admin, eliminación y actualización de lista |
| 4:10–5:00 | Integrante A | `pm2 status` por SSH, Nginx, Node y MongoDB |

Ensayar al menos dos veces y alternar la palabra entre ambos integrantes.

## Paso 5.4 — Cierre

- [ ] Demo completa en menos de 5 minutos.
- [ ] Ambos integrantes explican el flujo completo.
- [ ] Repositorio limpio y actualizado.
- [ ] Commit final: `docs(fase-5): README final, auditoria y guion de demo`.
- [ ] Push a `origin/jonycopia`.
- [ ] Entrega en Moodle con credenciales por el canal indicado.

---

# Problemas comunes y solución rápida

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB detenido | `Start-Service MongoDB` |
| Health `503` | API sin conexión a Mongo | Reiniciar backend tras iniciar MongoDB |
| `Failed to fetch` en React | API caída o CORS | Revisar `CORS_ORIGIN` y el puerto 4000 |
| `401` con token válido | Header mal formado | Usar `Authorization: Bearer <token>` |
| `403` al borrar | Usuario sin rol admin | Cambiar rol en Mongo o usar la cuenta admin |
| `400` con ID raro | `CastError` de Mongoose | Enviar un ObjectId de 24 caracteres |
| Validación de enum falla | Acento o mayúsculas distintas | Usar exactamente los catálogos de `constants.js` |
| Vite no lee `.env` | Variables leídas al arrancar | Detener y volver a iniciar Vite |
| Nginx devuelve 404 al recargar | Falta `try_files` | Agregar `try_files $uri /index.html;` |
| Nginx devuelve 502 en `/api` | PM2 caído | `pm2 status`, `pm2 logs api-proveedores` |
| Cambios no visibles en OCI | Build viejo | Recompilar frontend y `sudo systemctl reload nginx` |
| Seed duplica datos | Script no idempotente | Buscar por clave única antes de insertar |

# Definition of Done por fase

Una fase se considera terminada solo si:

1. El caso feliz y los casos de error están probados.
2. No hay errores en consola del navegador ni en logs del backend.
3. `npm.cmd run lint` y `npm.cmd run build` pasan en `frontend/`.
4. `.env` y `node_modules` siguen fuera de Git.
5. El README o la documentación de la fase están actualizados.
6. Existe un commit con mensaje `feat(fase-N): ...`.
