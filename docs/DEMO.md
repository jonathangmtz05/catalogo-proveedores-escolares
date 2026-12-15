# Guion de demo (5 minutos)

Objetivo: mostrar valor funcional + seguridad + calidad técnica.

## Antes de iniciar (checklist)

- API arriba y `GET /api/health` en `ok`.
- Frontend arriba (local o `http://129.80.48.31`).
- Datos seed cargados.
- Tener abiertas 2 ventanas: usuario normal y admin (o incógnito).

## Guion cronometrado

### 0:00–0:45 — Problema y solución
- “Escuelas de La Laguna necesitan encontrar proveedores por zona y giro.”
- Mostrar home y listado.

### 0:45–1:45 — Búsqueda y filtros
- Buscar por texto (`q`).
- Filtrar por municipio y giro.
- Cambiar orden y navegar páginas.
- Abrir ficha y mostrar contacto/WhatsApp.

### 1:45–2:45 — Registro y alta
- Registrar usuario (o iniciar con usuario demo).
- Crear proveedor nuevo.
- Mostrar que aparece en listado y en “Mis proveedores”.

### 2:45–3:30 — Permisos
- Con usuario no admin intentar borrar (no debe poder).
- Con admin borrar o mostrar control de borrado.
- Explicar: editar autor/admin, borrar solo admin.

### 3:30–4:15 — Calidad técnica
- Mostrar `/api/health`.
- Mostrar `/api/docs` (Swagger/OpenAPI).
- Mencionar validación Zod, rate limit, JWT, tests/CI.

### 4:15–5:00 — Cierre
- Estado: etapas 0–6 base + docs.
- Próximo: HTTPS/dominio y checklist final de operación.

## Plan B (si falla algo)

- Si falla la web desplegada: usar entorno local (`localhost:5173` + `localhost:4000`).
- Si falla MongoDB: mostrar capturas y `/api/health` esperado + explicación.
- Si falla login: usar cuenta seed ya creada.
- Si falla creación: usar proveedor ya existente para recorrer filtros/ficha.
