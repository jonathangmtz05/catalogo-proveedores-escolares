import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import app from '../src/app.js';
import Proveedor from '../src/models/Proveedor.js';
import { conectarBasePruebas, datosProveedor, limpiarBase } from './helpers.js';

beforeAll(conectarBasePruebas);
afterAll(() => mongoose.disconnect());

describe('GET /api/proveedores (listado)', () => {
  beforeEach(async () => {
    await limpiarBase();
    await Proveedor.create([
      datosProveedor({
        nombreEmpresa: 'Papelería Central',
        giro: 'Papelería',
        municipio: 'Torreón',
      }),
      datosProveedor({ nombreEmpresa: 'Uniformes Lerdo', giro: 'Uniformes', municipio: 'Lerdo' }),
      datosProveedor({
        nombreEmpresa: 'Cafetería Escolar',
        giro: 'Cafetería',
        municipio: 'Lerdo',
        descripcion: 'Venta de tortas y jugos',
      }),
      datosProveedor({
        nombreEmpresa: 'Álvarez Muebles',
        giro: 'Mobiliario',
        municipio: 'Matamoros',
      }),
    ]);
  });

  it('lista todos con los datos de paginación', async () => {
    const res = await request(app).get('/api/proveedores');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(4);
    expect(res.body.page).toBe(1);
    expect(res.body.pages).toBe(1);
    expect(res.body.data).toHaveLength(4);
  });

  it('filtra por municipio', async () => {
    const res = await request(app).get('/api/proveedores').query({ municipio: 'Lerdo' });
    expect(res.body.total).toBe(2);
    expect(res.body.data.every((p) => p.municipio === 'Lerdo')).toBe(true);
  });

  it('filtra por giro', async () => {
    const res = await request(app).get('/api/proveedores').query({ giro: 'Uniformes' });
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].nombreEmpresa).toBe('Uniformes Lerdo');
  });

  it('combina municipio y giro', async () => {
    const res = await request(app)
      .get('/api/proveedores')
      .query({ municipio: 'Lerdo', giro: 'Cafetería' });
    expect(res.body.total).toBe(1);
  });

  it('busca por nombre sin distinguir mayúsculas', async () => {
    const res = await request(app).get('/api/proveedores').query({ q: 'PAPEL' });
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].nombreEmpresa).toBe('Papelería Central');
  });

  it('busca también en la descripción', async () => {
    const res = await request(app).get('/api/proveedores').query({ q: 'tortas' });
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].nombreEmpresa).toBe('Cafetería Escolar');
  });

  it('trata los símbolos de regex como texto (no revienta)', async () => {
    const res = await request(app).get('/api/proveedores').query({ q: '.*(' });
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });

  it('pagina el resultado', async () => {
    const pagina1 = await request(app).get('/api/proveedores').query({ limit: 3, page: 1 });
    const pagina2 = await request(app).get('/api/proveedores').query({ limit: 3, page: 2 });
    expect(pagina1.body.data).toHaveLength(3);
    expect(pagina1.body.pages).toBe(2);
    expect(pagina2.body.data).toHaveLength(1);
    expect(pagina2.body.total).toBe(4);
  });

  it('ordena por nombre ascendente y descendente', async () => {
    const asc = await request(app).get('/api/proveedores').query({ sort: 'nombre' });
    const desc = await request(app).get('/api/proveedores').query({ sort: '-nombre' });
    const nombres = asc.body.data.map((p) => p.nombreEmpresa);
    expect(nombres[0]).toBe('Álvarez Muebles');
    expect(desc.body.data.map((p) => p.nombreEmpresa)).toEqual([...nombres].reverse());
  });

  it.each([
    ['municipio inválido', { municipio: 'Narnia' }],
    ['giro inválido', { giro: 'Magia' }],
    ['orden inválido', { sort: 'aleatorio' }],
    ['página cero', { page: 0 }],
    ['página con letras', { page: 'abc' }],
    ['límite mayor a 50', { limit: 51 }],
  ])('responde 400 con %s', async (_caso, query) => {
    const res = await request(app).get('/api/proveedores').query(query);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('GET /api/proveedores/:id', () => {
  beforeEach(limpiarBase);

  it('devuelve la ficha de un proveedor', async () => {
    const creado = await Proveedor.create(datosProveedor({ nombreEmpresa: 'Ficha Uno' }));
    const res = await request(app).get(`/api/proveedores/${creado._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.nombreEmpresa).toBe('Ficha Uno');
  });

  it('responde 404 si no existe', async () => {
    const res = await request(app).get(`/api/proveedores/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });

  it('responde 400 con un id mal formado', async () => {
    const res = await request(app).get('/api/proveedores/abc123');
    expect(res.status).toBe(400);
  });
});
