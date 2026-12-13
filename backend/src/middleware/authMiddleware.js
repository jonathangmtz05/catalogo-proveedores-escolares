import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import User from '../models/User.js';

function errorHttp(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Verifica el token Bearer y adjunta el usuario autenticado en `req.user`.
 */
export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization ?? '';

    if (!header.startsWith('Bearer ')) {
      throw errorHttp(401, 'No autorizado: token requerido');
    }

    const token = header.slice('Bearer '.length).trim();

    if (!token) {
      throw errorHttp(401, 'No autorizado: token requerido');
    }

    const decoded = jwt.verify(token, env.jwtSecret, {
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    });
    const user = await User.findById(decoded.id);

    if (!user) {
      throw errorHttp(401, 'El usuario del token ya no existe');
    }

    if (user.passwordCambiadaDespuesDe(decoded.iat)) {
      throw errorHttp(401, 'La contraseña cambió. Inicia sesión de nuevo.');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Restringe el acceso a usuarios con rol `admin`.
 * Debe ejecutarse después de `protect`.
 */
export function adminOnly(req, res, next) {
  if (req.user?.rol !== 'admin') {
    return next(errorHttp(403, 'No tienes permisos de administrador'));
  }

  next();
}
