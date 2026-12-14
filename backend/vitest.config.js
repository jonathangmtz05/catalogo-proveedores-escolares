import { defineConfig } from 'vitest/config';

// Las pruebas usan una base APARTE (termina en _test) para no tocar tus datos reales.
// Para usar otra, define MONGODB_URI_TEST (por ejemplo en GitHub Actions).
const URI_PRUEBAS = process.env.MONGODB_URI_TEST ?? 'mongodb://127.0.0.1:27017/proveedores_test';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    // Todos los archivos comparten la misma base: se ejecutan uno por uno.
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 20000,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: URI_PRUEBAS,
      JWT_SECRET: 'secreto-solo-para-pruebas',
      JWT_EXPIRES_IN: '1d',
      CORS_ORIGIN: 'http://localhost:5173',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/server.js', 'src/seed.js'],
      reporter: ['text', 'lcov'],
      thresholds: {
        lines: 85,
        functions: 90,
        branches: 70,
        // Meta del plan: al menos 75 % en controladores y middleware críticos.
        'src/controllers/**': { lines: 75 },
        'src/middleware/**': { lines: 75 },
      },
    },
  },
});
