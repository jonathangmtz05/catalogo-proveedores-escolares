import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import app from '../src/app.js';
import { conectarBasePruebas, limpiarBase } from './helpers.js';

beforeAll(async () => {
  await conectarBasePruebas();
  await limpiarBase();
});
afterAll(() => mongoose.disconnect());

describe('Cabeceras de seguridad', () => {
  it('incluye CSP, nosniff y protección contra frames', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('Límite de intentos en el login', () => {
  it('bloquea con 429 después de 10 intentos fallidos', async () => {
    const intento = () =>
      request(app).post('/api/auth/login').send({ email: 'x@test.mx', password: 'Incorrecta1' });

    const estados = [];
    for (let i = 0; i < 11; i += 1) {
      estados.push((await intento()).status);
    }

    expect(estados.slice(0, 10).every((estado) => estado === 401)).toBe(true);
    expect(estados[10]).toBe(429);
  });
});
