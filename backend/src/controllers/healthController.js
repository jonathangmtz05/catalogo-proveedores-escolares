import mongoose from 'mongoose';

const ESTADOS_CONEXION = ['disconnected', 'connected', 'connecting', 'disconnecting'];

/**
 * GET /api/health
 * Verifica que la API este viva y reporta el estado de MongoDB.
 */
export function healthCheck(req, res) {
  const readyState = mongoose.connection.readyState;
  const dbConnected = readyState === 1;

  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    db: dbConnected ? 'connected' : 'disconnected',
    dbState: ESTADOS_CONEXION[readyState] ?? 'unknown',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV ?? 'development',
  });
}
