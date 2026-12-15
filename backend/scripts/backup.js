/**
 * Respaldo de MongoDB usando mongodump.
 * Uso:
 *   node scripts/backup.js
 *   node scripts/backup.js --out backups/manual
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import 'dotenv/config';

const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/proveedores_escolares';
const args = process.argv.slice(2);
const outArg = args.find((a) => a.startsWith('--out='));
const outDir = outArg
  ? outArg.split('=')[1]
  : path.join('backups', new Date().toISOString().replace(/[:.]/g, '-'));

fs.mkdirSync(outDir, { recursive: true });

const resultado = spawnSync('mongodump', [`--uri=${uri}`, `--out=${outDir}`], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (resultado.error?.code === 'ENOENT') {
  console.error('[backup] No se encontró "mongodump". Instala MongoDB Database Tools.');
  process.exit(1);
}

if (resultado.status !== 0) {
  process.exit(resultado.status ?? 1);
}

console.log(`[backup] Respaldo creado en: ${outDir}`);
