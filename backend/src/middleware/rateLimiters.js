import { rateLimit } from 'express-rate-limit';

const mensaje = (texto) => ({ success: false, message: texto });

/**
 * Límite estricto para login y registro: frena la fuerza bruta.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true, // solo cuentan los intentos fallidos
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: mensaje('Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.'),
});

/**
 * Límite general de la API.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: mensaje('Demasiadas solicitudes. Intenta de nuevo en unos minutos.'),
  skip: (req) => req.path === '/health',
});
