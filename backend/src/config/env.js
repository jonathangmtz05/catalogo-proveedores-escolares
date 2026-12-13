import 'dotenv/config';

const REQUIRED_VARIABLES = ['MONGODB_URI', 'JWT_SECRET'];

const missing = REQUIRED_VARIABLES.filter((key) => !process.env[key]?.trim());

if (missing.length > 0) {
  console.error(
    `[config] Faltan variables de entorno obligatorias: ${missing.join(', ')}. ` +
      'Copia backend/.env.example a backend/.env y completa los valores.'
  );
  process.exit(1);
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  jwtIssuer: process.env.JWT_ISSUER ?? 'catalogo-proveedores-escolares',
  jwtAudience: process.env.JWT_AUDIENCE ?? 'catalogo-proveedores-escolares-web',
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
