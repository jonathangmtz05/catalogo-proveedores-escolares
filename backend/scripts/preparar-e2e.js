/**
 * Deja una base limpia y sembrada para las pruebas E2E.
 *
 * Lo ejecuta `frontend/e2e/global-setup.js` con MONGODB_URI apuntando a una base
 * aislada (por convención `proveedores_e2e`). La guarda evita borrar por error
 * la base de desarrollo: el nombre debe contener "e2e".
 */
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI ?? '';

if (!/e2e/i.test(uri)) {
  console.error('[e2e] MONGODB_URI debe apuntar a una base de pruebas que contenga "e2e".');
  process.exit(1);
}

console.log(`[e2e] Reiniciando base de pruebas: ${uri}`);

await mongoose.connect(uri);
await mongoose.connection.dropDatabase();
await mongoose.disconnect();

// Ejecuta el seed normal: crea los usuarios demo y los 10 proveedores.
await import('../src/seed.js');
