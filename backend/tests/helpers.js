import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

import { connectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import Proveedor from '../src/models/Proveedor.js';
import User from '../src/models/User.js';

/**
 * Conecta a la base de pruebas. Se niega a trabajar si la base no termina en
 * "_test", para que nunca se borren los datos reales por error.
 */
export async function conectarBasePruebas() {
  await connectDB();
  const nombre = mongoose.connection.name;
  if (!nombre.endsWith('_test')) {
    throw new Error(`Por seguridad, las pruebas solo corren en bases "_test" (actual: ${nombre})`);
  }
  await Proveedor.syncIndexes();
}

export async function limpiarBase() {
  await Promise.all([Proveedor.deleteMany({}), User.deleteMany({})]);
}

let contador = 0;

/**
 * Crea un usuario directo en la base y devuelve su token firmado.
 */
export async function crearUsuario({ rol = 'usuario', nombre = 'Usuario de Prueba' } = {}) {
  contador += 1;
  const user = await User.create({
    nombre,
    email: `prueba${contador}-${Date.now()}@test.mx`,
    password: await bcrypt.hash('Prueba12345', 4),
    rol,
  });
  const token = jwt.sign({ id: user._id, rol: user.rol }, env.jwtSecret, {
    expiresIn: '1h',
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });
  return { user, token };
}

export function datosProveedor(extra = {}) {
  contador += 1;
  return {
    nombreEmpresa: `Proveedor de Prueba ${contador}`,
    giro: 'Papelería',
    municipio: 'Torreón',
    nombreContacto: 'Contacto Prueba',
    telefono: '8711234567',
    emailContacto: 'contacto@prueba.mx',
    direccion: 'Calle Falsa 123',
    descripcion: 'Proveedor creado para pruebas automáticas.',
    ...extra,
  };
}

export const conAuth = (token) => ({ Authorization: `Bearer ${token}` });
