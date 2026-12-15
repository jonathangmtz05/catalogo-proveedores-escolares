import { z } from 'zod';

import {
  GIROS,
  MUNICIPIOS,
  ORDENES_PROVEEDORES,
  PASSWORD_MAX,
  PASSWORD_MIN,
  TELEFONO_REGEX,
} from '../../../shared/catalogo.js';

/**
 * Esquemas Zod compartidos por las rutas de la API. Son la única puerta de
 * entrada de datos: si algo no está aquí, no llega al controlador.
 */

const email = (mensajeRequerido, mensajeFormato) =>
  z
    .string({ error: mensajeRequerido })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: mensajeFormato }));

const password = z
  .string({ error: 'La contraseña es obligatoria' })
  .min(PASSWORD_MIN, `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres`)
  .max(PASSWORD_MAX, `La contraseña no puede exceder ${PASSWORD_MAX} caracteres`)
  .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
  .regex(/\d/, 'La contraseña debe incluir al menos un número');

/** Convierte "" en undefined para que los filtros vacíos usen su valor por defecto. */
const opcional = (schema) =>
  z.preprocess((valor) => (valor === '' ? undefined : valor), schema.optional());

const enteroDeQuery = (nombre, maximo, porDefecto) =>
  z.preprocess(
    (valor) => (valor === '' ? undefined : valor),
    z.coerce
      .number({ error: `${nombre} debe ser un número` })
      .int(`${nombre} debe ser un número entero`)
      .min(1, `${nombre} debe ser mayor o igual a 1`)
      .max(maximo, `${nombre} no puede ser mayor a ${maximo}`)
      .default(porDefecto)
  );

export const registerSchema = z.object({
  nombre: z
    .string({ error: 'El nombre es obligatorio' })
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(120, 'El nombre no puede exceder 120 caracteres'),
  email: email('El correo es obligatorio', 'El correo no tiene un formato válido'),
  password,
});

export const loginSchema = z.object({
  email: z
    .string({ error: 'El correo es obligatorio' })
    .trim()
    .min(1, 'El correo es obligatorio')
    .max(254, 'El correo no puede exceder 254 caracteres')
    .toLowerCase(),
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria')
    .max(PASSWORD_MAX, `La contraseña no puede exceder ${PASSWORD_MAX} caracteres`),
});

export const cambiarPasswordSchema = z
  .object({
    passwordActual: z
      .string({ error: 'La contraseña actual es obligatoria' })
      .min(1, 'La contraseña actual es obligatoria')
      .max(PASSWORD_MAX, `La contraseña actual no puede exceder ${PASSWORD_MAX} caracteres`),
    passwordNueva: password,
  })
  .refine((datos) => datos.passwordActual !== datos.passwordNueva, {
    path: ['passwordNueva'],
    message: 'La nueva contraseña debe ser distinta a la actual',
  });

const camposProveedor = {
  nombreEmpresa: z
    .string({ error: 'El nombre de la empresa es obligatorio' })
    .trim()
    .min(3, 'El nombre de la empresa debe tener al menos 3 caracteres')
    .max(120, 'El nombre de la empresa no puede exceder 120 caracteres'),
  giro: z.enum(GIROS, {
    error: `El giro debe ser uno de: ${GIROS.join(', ')}`,
  }),
  municipio: z.enum(MUNICIPIOS, {
    error: `El municipio debe ser uno de: ${MUNICIPIOS.join(', ')}`,
  }),
  nombreContacto: z
    .string({ error: 'El nombre de contacto es obligatorio' })
    .trim()
    .min(1, 'El nombre de contacto es obligatorio')
    .max(120, 'El nombre de contacto no puede exceder 120 caracteres'),
  telefono: z
    .string({ error: 'El teléfono es obligatorio' })
    .trim()
    .regex(TELEFONO_REGEX, 'El teléfono debe tener exactamente 10 dígitos'),
  emailContacto: email(
    'El correo de contacto es obligatorio',
    'El correo de contacto no tiene un formato válido'
  ),
  direccion: z
    .string({ error: 'La dirección es obligatoria' })
    .trim()
    .min(1, 'La dirección es obligatoria')
    .max(200, 'La dirección no puede exceder 200 caracteres'),
  descripcion: z
    .string({ error: 'La descripción debe ser un texto' })
    .trim()
    .max(500, 'La descripción no puede exceder 500 caracteres')
    .optional(),
};

export const proveedorSchema = z.object(camposProveedor);

export const proveedorUpdateSchema = z
  .object(camposProveedor)
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  });

export const filtrosSchema = z.object({
  municipio: opcional(
    z.enum(MUNICIPIOS, {
      error: `Municipio inválido. Valores permitidos: ${MUNICIPIOS.join(', ')}`,
    })
  ),
  giro: opcional(
    z.enum(GIROS, {
      error: `Giro inválido. Valores permitidos: ${GIROS.join(', ')}`,
    })
  ),
  q: opcional(
    z
      .string({ error: 'El parámetro q debe ser un texto' })
      .trim()
      .max(80, 'La búsqueda no puede exceder 80 caracteres')
  ),
  sort: opcional(
    z.enum(ORDENES_PROVEEDORES, {
      error: `Orden inválido. Valores permitidos: ${ORDENES_PROVEEDORES.join(', ')}`,
    })
  ),
  page: enteroDeQuery('page', Infinity, 1),
  limit: enteroDeQuery('limit', 50, 12),
});
