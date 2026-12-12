import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import app from '../src/app.js';
import { conAuth, conectarBasePruebas, limpiarBase } from './helpers.js';

const usuarioValido = {
  nombre: 'Paola Machado',
  email: 'paola@test.mx',
  password: 'Clave12345',
};

beforeAll(conectarBasePruebas);
beforeEach(limpiarBase);
afterAll(() => mongoose.disconnect());

describe('POST /api/auth/register', () => {
  it('crea la cuenta, devuelve token y nunca el hash', async () => {
    const res = await request(app).post('/api/auth/register').send(usuarioValido);
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('paola@test.mx');
    expect(res.body.data.user.rol).toBe('usuario');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('no deja a nadie registrarse como admin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...usuarioValido, rol: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.rol).toBe('usuario');
  });

  it('rechaza un correo repetido con 409', async () => {
    await request(app).post('/api/auth/register').send(usuarioValido);
    const res = await request(app).post('/api/auth/register').send(usuarioValido);
    expect(res.status).toBe(409);
  });

  it.each([
    ['sin nombre', { nombre: '' }],
    ['sin correo', { email: '' }],
    ['con contraseña corta', { password: 'Ab1' }],
    ['con contraseña sin números', { password: 'sololetrasaqui' }],
    ['con contraseña sin letras', { password: '123456789' }],
  ])('rechaza el registro %s con 400', async (_caso, cambio) => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...usuarioValido, ...cambio });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(usuarioValido);
  });

  it('inicia sesión con credenciales correctas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: usuarioValido.email, password: usuarioValido.password });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTypeOf('string');
  });

  it('acepta el correo en mayúsculas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'PAOLA@TEST.MX', password: usuarioValido.password });
    expect(res.status).toBe(200);
  });

  it('rechaza una contraseña incorrecta con 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: usuarioValido.email, password: 'Incorrecta99' });
    expect(res.status).toBe(401);
  });

  it('rechaza un usuario inexistente con el mismo 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nadie@test.mx', password: 'Clave12345' });
    expect(res.status).toBe(401);
  });

  it('rechaza una petición sin datos con 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('devuelve el usuario con un token válido', async () => {
    const registro = await request(app).post('/api/auth/register').send(usuarioValido);
    const res = await request(app).get('/api/auth/me').set(conAuth(registro.body.data.token));
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('paola@test.mx');
  });

  it('responde 401 sin token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('responde 401 con un token inválido', async () => {
    const res = await request(app).get('/api/auth/me').set(conAuth('token.falso.123'));
    expect(res.status).toBe(401);
  });
});
