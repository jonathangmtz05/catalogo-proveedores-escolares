import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import app from './app.js';

const server = app.listen(env.port, () => {
  console.log(`[api] Servidor escuchando en http://localhost:${env.port}`);
  console.log(`[api] Entorno: ${env.nodeEnv}`);
});

connectDB().catch((error) => {
  console.error('[db] No se pudo conectar a MongoDB:', error.message);
  console.error(
    '[db] La API sigue activa, pero /api/health responderá 503 hasta que MongoDB esté disponible.'
  );
});

let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`\n[api] ${signal} recibido. Cerrando servidor...`);

  const forceExit = setTimeout(() => {
    console.error('[api] Cierre forzado por timeout');
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async () => {
    try {
      await disconnectDB();
      console.log('[api] Conexión cerrada correctamente');
      process.exit(0);
    } catch (error) {
      console.error('[api] Error al cerrar la conexión:', error.message);
      process.exit(1);
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[api] Promesa rechazada sin manejar:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[api] Excepción no capturada:', error);
  shutdown('uncaughtException');
});
