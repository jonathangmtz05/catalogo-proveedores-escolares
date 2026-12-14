import { defineConfig, devices } from '@playwright/test';

const API_PORT = 4100;
const WEB_PORT = 5174;
const MONGO_URI = process.env.E2E_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/proveedores_e2e';
const ORIGEN_WEB = `http://127.0.0.1:${WEB_PORT}`;

/**
 * E2E aislado del entorno de desarrollo: API en 4100 con base `proveedores_e2e`
 * y Vite en 5174 apuntando a esa API. Así las pruebas pueden borrar y sembrar
 * datos sin tocar la base real.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: ORIGEN_WEB,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  globalSetup: './e2e/global-setup.js',
  webServer: [
    {
      command: 'npm run start',
      cwd: '../backend',
      url: `http://127.0.0.1:${API_PORT}/api/health`,
      timeout: 60_000,
      reuseExistingServer: false,
      env: {
        NODE_ENV: 'test',
        PORT: String(API_PORT),
        MONGODB_URI: MONGO_URI,
        JWT_SECRET: 'secreto-solo-para-pruebas-e2e',
        JWT_EXPIRES_IN: '1d',
        CORS_ORIGIN: `${ORIGEN_WEB},http://localhost:${WEB_PORT}`,
      },
    },
    {
      command: `npm run dev -- --host 127.0.0.1 --port ${WEB_PORT} --strictPort --bypass-lock`,
      url: ORIGEN_WEB,
      timeout: 60_000,
      reuseExistingServer: false,
      env: {
        VITE_API_URL: `http://127.0.0.1:${API_PORT}/api`,
      },
    },
  ],
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
