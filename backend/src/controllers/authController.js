import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import User from '../models/User.js';

const BCRYPT_ROUNDS = 12;

function errorHttp(statusCode, message, errors) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (errors) error.errors = errors;
  return error;
}

function firmarToken(user) {
  return jwt.sign({ id: user._id, rol: user.rol }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });
}

/**
 * POST /api/auth/register
 * El body llega validado y normalizado por `registerSchema`.
 */
export async function register(req, res) {
  const { nombre, email, password } = req.body;

  const existente = await User.exists({ email });

  if (existente) {
    throw errorHttp(409, 'Ya existe una cuenta con ese correo', [
      { field: 'email', message: 'Ese correo ya está registrado' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    nombre,
    email,
    password: passwordHash,
  });

  res.status(201).json({
    success: true,
    data: {
      token: firmarToken(user),
      user: user.toPublico(),
    },
  });
}

/**
 * POST /api/auth/login
 * El body llega validado y normalizado por `loginSchema`.
 */
export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  const credencialesInvalidas = errorHttp(401, 'Credenciales inválidas');

  if (!user) {
    throw credencialesInvalidas;
  }

  const coincide = await user.compararPassword(password);

  if (!coincide) {
    throw credencialesInvalidas;
  }

  res.json({
    success: true,
    data: {
      token: firmarToken(user),
      user: user.toPublico(),
    },
  });
}

/**
 * GET /api/auth/me
 * Devuelve el usuario autenticado a partir del token.
 */
export async function me(req, res) {
  res.json({ success: true, data: req.user.toPublico() });
}

/**
 * PUT /api/auth/password
 * Cambia la contraseña, registra `passwordChangedAt` y devuelve un token nuevo.
 * Los tokens emitidos antes del cambio dejan de ser válidos.
 */
export async function cambiarPassword(req, res) {
  const { passwordActual, passwordNueva } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw errorHttp(401, 'El usuario del token ya no existe');
  }

  const coincide = await user.compararPassword(passwordActual);

  if (!coincide) {
    throw errorHttp(401, 'La contraseña actual no es correcta', [
      { field: 'passwordActual', message: 'La contraseña actual no es correcta' },
    ]);
  }

  user.password = await bcrypt.hash(passwordNueva, BCRYPT_ROUNDS);
  await user.save();

  res.json({
    success: true,
    message: 'Contraseña actualizada. Las demás sesiones se cerraron.',
    data: {
      token: firmarToken(user),
      user: user.toPublico(),
    },
  });
}
