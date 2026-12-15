import mongoose from 'mongoose';

import { EMAIL_REGEX, GIROS, MUNICIPIOS, TELEFONO_REGEX } from '../../../shared/catalogo.js';

export { GIROS, MUNICIPIOS };

const ProveedorSchema = new mongoose.Schema(
  {
    nombreEmpresa: {
      type: String,
      required: [true, 'El nombre de la empresa es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre de la empresa debe tener al menos 3 caracteres'],
      maxlength: [120, 'El nombre de la empresa no puede exceder 120 caracteres'],
    },
    giro: {
      type: String,
      required: [true, 'El giro comercial es obligatorio'],
      enum: {
        values: GIROS,
        message: `El giro debe ser uno de: ${GIROS.join(', ')}`,
      },
    },
    municipio: {
      type: String,
      required: [true, 'El municipio es obligatorio'],
      enum: {
        values: MUNICIPIOS,
        message: `El municipio debe ser uno de: ${MUNICIPIOS.join(', ')}`,
      },
    },
    nombreContacto: {
      type: String,
      required: [true, 'El nombre de contacto es obligatorio'],
      trim: true,
      maxlength: [120, 'El nombre de contacto no puede exceder 120 caracteres'],
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
      match: [TELEFONO_REGEX, 'El teléfono debe tener exactamente 10 dígitos'],
    },
    emailContacto: {
      type: String,
      required: [true, 'El correo de contacto es obligatorio'],
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'El correo de contacto no tiene un formato válido'],
    },
    direccion: {
      type: String,
      required: [true, 'La dirección es obligatoria'],
      trim: true,
      maxlength: [200, 'La dirección no puede exceder 200 caracteres'],
    },
    descripcion: {
      type: String,
      trim: true,
      maxlength: [500, 'La descripción no puede exceder 500 caracteres'],
      default: '',
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    actualizadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'proveedores',
    versionKey: false,
  }
);

ProveedorSchema.index({ municipio: 1, giro: 1 });
ProveedorSchema.index({ creadoPor: 1 });
ProveedorSchema.index({ createdAt: -1 });
// Evita duplicados: misma empresa en el mismo municipio (sin distinguir mayúsculas).
ProveedorSchema.index(
  { nombreEmpresa: 1, municipio: 1 },
  { unique: true, collation: { locale: 'es', strength: 2 } }
);
// Búsqueda por texto (complementa el filtro por regex usado en listados).
ProveedorSchema.index(
  { nombreEmpresa: 'text', descripcion: 'text', nombreContacto: 'text' },
  {
    default_language: 'spanish',
    weights: { nombreEmpresa: 5, nombreContacto: 2, descripcion: 1 },
    name: 'proveedor_texto',
  }
);

export default mongoose.model('Proveedor', ProveedorSchema);
