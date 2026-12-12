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

function normalizarEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function firmarToken(user) {
  return jwt.sign({ id: user._id, rol: user.rol }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * POST /api/auth/register
 */
export async function register(req, res) {
  const { nombre, email, password } = req.body ?? {};
  const emailNormalizado = normalizarEmail(email);

  if (!nombre?.trim()) {
    throw errorHttp(400, 'El nombre es obligatorio', [
      { field: 'nombre', message: 'El nombre es obligatorio' },
    ]);
  }

  if (!emailNormalizado) {
    throw errorHttp(400, 'El correo es obligatorio', [
      { field: 'email', message: 'El correo es obligatorio' },
    ]);
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw errorHttp(400, 'La contraseña debe tener al menos 8 caracteres', [
      { field: 'password', message: 'La contraseña debe tener al menos 8 caracteres' },
    ]);
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password) || password.length > 72) {
    throw errorHttp(400, 'La contraseña debe incluir al menos una letra y un número', [
      { field: 'password', message: 'Usa 8 a 72 caracteres con al menos una letra y un número' },
    ]);
  }

  const existente = await User.exists({ email: emailNormalizado });

  if (existente) {
    throw errorHttp(409, 'Ya existe una cuenta con ese correo', [
      { field: 'email', message: 'Ese correo ya está registrado' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    nombre: nombre.trim(),
    email: emailNormalizado,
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
 */
export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const emailNormalizado = normalizarEmail(email);

  if (!emailNormalizado || typeof password !== 'string' || password.length === 0) {
    throw errorHttp(400, 'Debes enviar correo y contraseña', [
      { field: 'email', message: 'El correo es obligatorio' },
      { field: 'password', message: 'La contraseña es obligatoria' },
    ]);
  }

  const user = await User.findOne({ email: emailNormalizado }).select('+password');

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
