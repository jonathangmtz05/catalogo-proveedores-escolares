import mongoose from 'mongoose';

export const GIROS = [
  'Papelería',
  'Uniformes',
  'Mobiliario',
  'Equipo de Cómputo',
  'Cafetería',
  'Mantenimiento',
];

export const MUNICIPIOS = ['Torreón', 'Gómez Palacio', 'Lerdo', 'Matamoros'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TELEFONO_REGEX = /^\d{10}$/;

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
      required: [true, 'El telefono es obligatorio'],
      trim: true,
      match: [TELEFONO_REGEX, 'El telefono debe tener exactamente 10 digitos'],
    },
    emailContacto: {
      type: String,
      required: [true, 'El correo de contacto es obligatorio'],
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'El correo de contacto no tiene un formato valido'],
    },
    direccion: {
      type: String,
      required: [true, 'La direccion es obligatoria'],
      trim: true,
      maxlength: [200, 'La direccion no puede exceder 200 caracteres'],
    },
    descripcion: {
      type: String,
      trim: true,
      maxlength: [500, 'La descripcion no puede exceder 500 caracteres'],
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'proveedores',
    versionKey: false,
  }
);

ProveedorSchema.index({ municipio: 1, giro: 1 });

export default mongoose.model('Proveedor', ProveedorSchema);
