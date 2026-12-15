# Manual de administrador

Guía para tareas administrativas del catálogo.

## Rol administrador

El rol `admin` puede:
- Editar cualquier proveedor.
- Eliminar proveedores.
- Usar todas las funciones de usuario autenticado.

El rol `usuario` puede crear proveedores y editar solo los propios.

## Credenciales demo (desarrollo local)

> Solo para entorno local/demo. En producción se deben cambiar.

- Admin: `admin@lalaguna.mx` / `Admin12345`
- Usuario: `usuario@lalaguna.mx` / `Usuario12345`

## Crear/promover admin (local)

1. Configura `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` en `backend/.env`.
2. Ejecuta `npm run seed` en `backend/` (o desde raíz `npm run seed`).
3. Si el usuario ya existe, el seed asegura el rol admin.

## Operación en producción

- Usar `deploy/.env.production.example` como base.
- Definir `JWT_SECRET` largo y único.
- Definir `SEED_*` con contraseñas reales (no demo). `SEED_ALLOW_PROD=true` solo para carga inicial controlada.
- `CORS_ORIGIN` debe contener el dominio real del frontend.
- Mantener `EXPOSE_DOCS=false` salvo necesidad temporal.

## Moderación de proveedores

1. Inicia sesión como admin.
2. Abre la ficha del proveedor.
3. Usa **Editar** para corregir datos o **Eliminar** para retirar el registro.
4. La eliminación pide confirmación.

## Backups y restore

```bash
# En servidor (recomendado)
cd /var/www/catalogo-proveedores
./deploy/backup-mongodb.sh

# Restore (probar primero en base temporal)
mongorestore --uri="mongodb://127.0.0.1:27017/proveedores_restore_test" --drop /ruta/backup/<timestamp>/proveedores_escolares
```

## Incidentes rápidos

- **No se puede borrar:** confirma que la cuenta es admin (rol en JWT/sesión actual).
- **No aparecen usuarios en tu Mongo local:** estás viendo otra BD; revisa la `MONGODB_URI` real del servidor.
- **Tras cambiar contraseña:** tokens anteriores quedan inválidos (comportamiento esperado).
