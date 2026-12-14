import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const backendDir = fileURLToPath(new URL('../../backend', import.meta.url));
const mongoUri = process.env.E2E_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/proveedores_e2e';

/**
 * Antes de arrancar los servidores: recrea y siembra la base aislada de E2E.
 * Nunca usa la base de desarrollo.
 */
export default function globalSetup() {
  execFileSync(process.execPath, ['scripts/preparar-e2e.js'], {
    cwd: backendDir,
    env: { ...process.env, NODE_ENV: 'test', MONGODB_URI: mongoUri },
    stdio: 'inherit',
  });
}
