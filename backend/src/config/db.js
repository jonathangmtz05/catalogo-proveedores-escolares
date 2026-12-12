import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Abre la conexión con MongoDB y registra los eventos relevantes del ciclo de vida.
 * La API puede arrancar sin base de datos para que /api/health reporte el estado real.
 */
export async function connectDB() {
  mongoose.connection.on('connected', () => {
    console.log(
      `[db] MongoDB conectado en ${mongoose.connection.host}:${mongoose.connection.port}`
    );
  });

  mongoose.connection.on('error', (error) => {
    console.error('[db] Error de MongoDB:', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] Conexión con MongoDB perdida');
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
