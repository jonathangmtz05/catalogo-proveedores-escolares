import { ZodError } from 'zod';

/**
 * Middleware para rutas inexistentes. Devuelve siempre JSON para que el
 * frontend pueda mostrar un mensaje claro.
 */
export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Middleware central de errores. Normaliza los errores de Zod, Mongoose, JWT y
 * CORS a un contrato JSON único: { success, message, errors?, stack? }.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode ?? err.status ?? 500;
  let message = err.message ?? 'Error interno del servidor';
  let errors = err.errors;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Los datos enviados no son válidos';
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Los datos enviados no son válidos';
    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Identificador inválido: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const campos = Object.keys(err.keyValue ?? {});
    message = campos.includes('nombreEmpresa')
      ? 'Ya existe un proveedor con ese nombre en ese municipio'
      : campos.includes('email')
        ? 'Ya existe una cuenta con ese correo'
        : 'Ya existe un registro con esos datos';
    // Se marca un solo campo para no repetir el mismo mensaje dos veces:
    // el índice único de proveedores es la pareja nombre + municipio.
    const campo = campos.includes('nombreEmpresa')
      ? 'nombreEmpresa'
      : campos.includes('email')
        ? 'email'
        : campos[0];
    errors = campo ? [{ field: campo, message }] : undefined;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token inválido';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'El token expiró, inicia sesión de nuevo';
  } else if (message.startsWith('Origen no permitido por CORS')) {
    statusCode = 403;
  }

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(process.env.NODE_ENV === 'development' && err.stack ? { stack: err.stack } : {}),
  });
}
