/**
 * Restaura un respaldo creado con mongodump.
 * Uso:
 *   node scripts/restore.js --from backups/2026-...
 *   node scripts/restore.js --from backups/2026-... --drop
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

import 'dotenv/config';

const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/proveedores_escolares';
const args = process.argv.slice(2);
const fromArg = args.find((a) => a.startsWith('--from='));
const from = fromArg?.split('=')[1] ?? args[0];
const drop = args.includes('--drop');

if (!from) {
  console.error('Uso: node scripts/restore.js --from <carpeta-backup> [--drop]');
  process.exit(1);
}

if (!fs.existsSync(from)) {
  console.error(`[restore] No existe la carpeta de respaldo: ${from}`);
  process.exit(1);
}

const mongorestoreArgs = [`--uri=${uri}`];
if (drop) mongorestoreArgs.push('--drop');
mongorestoreArgs.push(from);

const resultado = spawnSync('mongorestore', mongorestoreArgs, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (resultado.error?.code === 'ENOENT') {
  console.error('[restore] No se encontró "mongorestore". Instala MongoDB Database Tools.');
  process.exit(1);
}

if (resultado.status !== 0) {
  process.exit(resultado.status ?? 1);
}

console.log(`[restore] Respaldo restaurado desde: ${from}`);
