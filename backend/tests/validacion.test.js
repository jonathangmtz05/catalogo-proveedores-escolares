import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import app from '../src/app.js';
import { env } from '../src/config/env.js';
import {
  conAuth,
  conectarBasePruebas,
  crearUsuario,
  datosProveedor,
  limpiarBase,
} from './helpers.js';

const usuarioValido = {
  nombre: 'Valeria Prueba',
  email: 'valeria@test.mx',
  password: 'Clave12345',
};

beforeAll(conectarBasePruebas);
beforeEach(limpiarBase);
afterAll(() => mongoose.disconnect());

describe('Validación con Zod', () => {
  it('devuelve 400 con el detalle por campo', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Al', email: 'no-es-correo', password: 'corta' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/no son válidos/i);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'nombre' }),
        expect.objectContaining({ field: 'email' }),
        expect.objectContaining({ field: 'password' }),
      ])
    );
  });

  it('rechaza una contraseña de más de 72 caracteres', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...usuarioValido, password: `A1${'x'.repeat(72)}` });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'password' })])
    );
  });

  it('rechaza claves de operadores de MongoDB', async () => {
    const { token } = await crearUsuario();

    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(token))
      .send({ ...datosProveedor(), $where: 'this.nombreEmpresa' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/\$where/);
  });

  it('rechaza claves con punto', async () => {
    const { token } = await crearUsuario();

    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(token))
      .send({ ...datosProveedor(), 'nombreEmpresa.$ne': 'x' });

    expect(res.status).toBe(400);
  });

  it.each([
    ['limit fuera de rango', { limit: '999' }],
    ['page en cero', { page: '0' }],
    ['municipio inexistente', { municipio: 'Narnia' }],
    ['orden desconocido', { sort: 'inventado' }],
    ['búsqueda demasiado larga', { q: 'x'.repeat(81) }],
  ])('rechaza filtros con %s (400)', async (_caso, query) => {
    const res = await request(app).get('/api/proveedores').query(query);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('JWT endurecido', () => {
  it('rechaza un token firmado sin issuer ni audience', async () => {
    const { user } = await crearUsuario();
    const tokenSinEmisor = jwt.sign({ id: user._id, rol: user.rol }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const res = await request(app).get('/api/auth/me').set(conAuth(tokenSinEmisor));

    expect(res.status).toBe(401);
  });
});

describe('PUT /api/auth/password', () => {
  async function registrar() {
    const res = await request(app).post('/api/auth/register').send(usuarioValido);
    return res.body.data;
  }

  it('cambia la contraseña y cierra las sesiones anteriores', async () => {
    const { token } = await registrar();

    const cambio = await request(app)
      .put('/api/auth/password')
      .set(conAuth(token))
      .send({ passwordActual: usuarioValido.password, passwordNueva: 'NuevaClave678' });

    expect(cambio.status).toBe(200);
    expect(cambio.body.data.token).toBeTypeOf('string');

    const tokenViejo = await request(app).get('/api/auth/me').set(conAuth(token));
    expect(tokenViejo.status).toBe(401);

    const tokenNuevo = await request(app)
      .get('/api/auth/me')
      .set(conAuth(cambio.body.data.token));
    expect(tokenNuevo.status).toBe(200);

    const loginViejo = await request(app)
      .post('/api/auth/login')
      .send({ email: usuarioValido.email, password: usuarioValido.password });
    expect(loginViejo.status).toBe(401);

    const loginNuevo = await request(app)
      .post('/api/auth/login')
      .send({ email: usuarioValido.email, password: 'NuevaClave678' });
    expect(loginNuevo.status).toBe(200);
  });

  it('rechaza la contraseña actual incorrecta', async () => {
    const { token } = await registrar();

    const res = await request(app)
      .put('/api/auth/password')
      .set(conAuth(token))
      .send({ passwordActual: 'Incorrecta123', passwordNueva: 'NuevaClave678' });

    expect(res.status).toBe(401);
  });

  it('rechaza repetir la misma contraseña', async () => {
    const { token } = await registrar();

    const res = await request(app)
      .put('/api/auth/password')
      .set(conAuth(token))
      .send({
        passwordActual: usuarioValido.password,
        passwordNueva: usuarioValido.password,
      });

    expect(res.status).toBe(400);
  });

  it('exige iniciar sesión', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .send({ passwordActual: 'Clave12345', passwordNueva: 'NuevaClave678' });

    expect(res.status).toBe(401);
  });
});
