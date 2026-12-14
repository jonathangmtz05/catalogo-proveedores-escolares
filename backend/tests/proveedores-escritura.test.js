import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import app from '../src/app.js';
import Proveedor from '../src/models/Proveedor.js';
import {
  conAuth,
  conectarBasePruebas,
  crearUsuario,
  datosProveedor,
  limpiarBase,
} from './helpers.js';

let dueno;
let otro;
let admin;

beforeAll(conectarBasePruebas);
afterAll(() => mongoose.disconnect());

beforeEach(async () => {
  await limpiarBase();
  dueno = await crearUsuario({ nombre: 'Usuario Dueño' });
  otro = await crearUsuario({ nombre: 'Otro Usuario' });
  admin = await crearUsuario({ rol: 'admin', nombre: 'Administrador' });
});

describe('POST /api/proveedores (alta)', () => {
  it('exige iniciar sesión', async () => {
    const res = await request(app).post('/api/proveedores').send(datosProveedor());
    expect(res.status).toBe(401);
  });

  it('crea el proveedor y registra al autor', async () => {
    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(dueno.token))
      .send(datosProveedor({ nombreEmpresa: 'Mi Papelería' }));
    expect(res.status).toBe(201);
    expect(res.body.data.nombreEmpresa).toBe('Mi Papelería');
    expect(res.body.data.creadoPor).toBe(String(dueno.user._id));
  });

  it('ignora un creadoPor falso enviado en el body', async () => {
    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(dueno.token))
      .send(datosProveedor({ creadoPor: String(otro.user._id) }));
    expect(res.status).toBe(201);
    expect(res.body.data.creadoPor).toBe(String(dueno.user._id));
  });

  it.each([
    ['nombre muy corto', { nombreEmpresa: 'ab' }],
    ['giro inválido', { giro: 'Magia' }],
    ['municipio inválido', { municipio: 'Narnia' }],
    ['teléfono de 9 dígitos', { telefono: '871123456' }],
    ['teléfono con letras', { telefono: '87112345ab' }],
    ['correo inválido', { emailContacto: 'no-es-correo' }],
    ['sin dirección', { direccion: '' }],
  ])('rechaza datos con %s (400)', async (_caso, cambio) => {
    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(dueno.token))
      .send(datosProveedor(cambio));
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('rechaza un duplicado (mismo nombre y municipio) con 409', async () => {
    const datos = datosProveedor({ nombreEmpresa: 'Repetida', municipio: 'Lerdo' });
    await request(app).post('/api/proveedores').set(conAuth(dueno.token)).send(datos);
    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(otro.token))
      .send({ ...datos, nombreEmpresa: 'REPETIDA' });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/ya existe un proveedor/i);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'nombreEmpresa' })])
    );
  });

  it('permite el mismo nombre en otro municipio', async () => {
    const datos = datosProveedor({ nombreEmpresa: 'Cadena Escolar', municipio: 'Lerdo' });
    await request(app).post('/api/proveedores').set(conAuth(dueno.token)).send(datos);
    const res = await request(app)
      .post('/api/proveedores')
      .set(conAuth(dueno.token))
      .send({ ...datos, municipio: 'Torreón' });
    expect(res.status).toBe(201);
  });
});

describe('PUT /api/proveedores/:id (edición y permisos)', () => {
  let proveedor;

  beforeEach(async () => {
    proveedor = await Proveedor.create(
      datosProveedor({ nombreEmpresa: 'Del Dueño', creadoPor: dueno.user._id })
    );
  });

  it('exige iniciar sesión', async () => {
    const res = await request(app)
      .put(`/api/proveedores/${proveedor._id}`)
      .send({ telefono: '8710000000' });
    expect(res.status).toBe(401);
  });

  it('el autor puede editar lo suyo', async () => {
    const res = await request(app)
      .put(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(dueno.token))
      .send({ telefono: '8719999999' });
    expect(res.status).toBe(200);
    expect(res.body.data.telefono).toBe('8719999999');
    expect(res.body.data.actualizadoPor).toBe(String(dueno.user._id));
  });

  it('otro usuario NO puede editarlo (403) y el dato no cambia', async () => {
    const res = await request(app)
      .put(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(otro.token))
      .send({ telefono: '8710000000' });
    expect(res.status).toBe(403);
    const enBase = await Proveedor.findById(proveedor._id);
    expect(enBase.telefono).toBe('8711234567');
  });

  it('un admin puede editar cualquier proveedor', async () => {
    const res = await request(app)
      .put(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(admin.token))
      .send({ descripcion: 'Editada por admin' });
    expect(res.status).toBe(200);
    expect(res.body.data.descripcion).toBe('Editada por admin');
  });

  it('no deja cambiar al autor por el body', async () => {
    await request(app)
      .put(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(dueno.token))
      .send({ creadoPor: String(otro.user._id) });
    const enBase = await Proveedor.findById(proveedor._id);
    expect(String(enBase.creadoPor)).toBe(String(dueno.user._id));
  });

  it('valida los datos al editar (400)', async () => {
    const res = await request(app)
      .put(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(dueno.token))
      .send({ telefono: '123' });
    expect(res.status).toBe(400);
  });

  it('responde 404 si el proveedor no existe', async () => {
    const res = await request(app)
      .put(`/api/proveedores/${new mongoose.Types.ObjectId()}`)
      .set(conAuth(admin.token))
      .send({ telefono: '8710000000' });
    expect(res.status).toBe(404);
  });

  it('un proveedor sin autor solo lo edita un admin', async () => {
    const huerfano = await Proveedor.create(datosProveedor({ nombreEmpresa: 'Sin Autor' }));
    const comoUsuario = await request(app)
      .put(`/api/proveedores/${huerfano._id}`)
      .set(conAuth(dueno.token))
      .send({ telefono: '8710000000' });
    const comoAdmin = await request(app)
      .put(`/api/proveedores/${huerfano._id}`)
      .set(conAuth(admin.token))
      .send({ telefono: '8710000000' });
    expect(comoUsuario.status).toBe(403);
    expect(comoAdmin.status).toBe(200);
  });
});

describe('DELETE /api/proveedores/:id', () => {
  let proveedor;

  beforeEach(async () => {
    proveedor = await Proveedor.create(
      datosProveedor({ nombreEmpresa: 'Para Borrar', creadoPor: dueno.user._id })
    );
  });

  it('exige iniciar sesión (401)', async () => {
    const res = await request(app).delete(`/api/proveedores/${proveedor._id}`);
    expect(res.status).toBe(401);
  });

  it('ni el autor puede borrar (403): solo admin', async () => {
    const res = await request(app)
      .delete(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(dueno.token));
    expect(res.status).toBe(403);
    expect(await Proveedor.countDocuments()).toBe(1);
  });

  it('el admin lo elimina', async () => {
    const res = await request(app)
      .delete(`/api/proveedores/${proveedor._id}`)
      .set(conAuth(admin.token));
    expect(res.status).toBe(200);
    expect(await Proveedor.countDocuments()).toBe(0);
  });

  it('responde 404 si ya no existe', async () => {
    const res = await request(app)
      .delete(`/api/proveedores/${new mongoose.Types.ObjectId()}`)
      .set(conAuth(admin.token));
    expect(res.status).toBe(404);
  });
});

describe('GET /api/proveedores/mios', () => {
  it('exige iniciar sesión', async () => {
    const res = await request(app).get('/api/proveedores/mios');
    expect(res.status).toBe(401);
  });

  it('devuelve solo los proveedores del usuario', async () => {
    await Proveedor.create([
      datosProveedor({ nombreEmpresa: 'Mío Uno', creadoPor: dueno.user._id }),
      datosProveedor({ nombreEmpresa: 'Mío Dos', creadoPor: dueno.user._id }),
      datosProveedor({ nombreEmpresa: 'De Otro', creadoPor: otro.user._id }),
    ]);
    const res = await request(app).get('/api/proveedores/mios').set(conAuth(dueno.token));
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.data.map((p) => p.nombreEmpresa).sort()).toEqual(['Mío Dos', 'Mío Uno']);
  });

  it('respeta la búsqueda dentro de los míos', async () => {
    await Proveedor.create([
      datosProveedor({ nombreEmpresa: 'Papelería Mía', creadoPor: dueno.user._id }),
      datosProveedor({ nombreEmpresa: 'Cafetería Mía', creadoPor: dueno.user._id }),
    ]);
    const res = await request(app)
      .get('/api/proveedores/mios')
      .query({ q: 'cafet' })
      .set(conAuth(dueno.token));
    expect(res.body.total).toBe(1);
  });
});
