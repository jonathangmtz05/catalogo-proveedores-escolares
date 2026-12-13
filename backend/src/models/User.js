import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ROLES = ['usuario', 'admin'];

const UserSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [120, 'El nombre no puede exceder 120 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'El correo no tiene un formato válido'],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
      maxlength: [72, 'La contraseña no puede exceder 72 caracteres'],
      select: false,
    },
    rol: {
      type: String,
      enum: {
        values: ROLES,
        message: `El rol debe ser uno de: ${ROLES.join(', ')}`,
      },
      default: 'usuario',
    },
    // Los tokens emitidos antes de esta marca dejan de ser válidos.
    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'users',
    versionKey: false,
  }
);

UserSchema.pre('save', function registrarCambioPassword() {
  if (!this.isModified('password')) return;

  this.passwordChangedAt = new Date();
});

/**
 * Compara una contraseña en texto plano con el hash almacenado.
 * Requiere que el documento se haya consultado con `.select('+password')`.
 */
UserSchema.methods.compararPassword = function compararPassword(candidata) {
  return bcrypt.compare(candidata, this.password);
};

/**
 * Indica si la contraseña se cambió después de emitir un token (iat en segundos).
 */
UserSchema.methods.passwordCambiadaDespuesDe = function passwordCambiadaDespuesDe(iatSegundos) {
  if (!this.passwordChangedAt || !iatSegundos) return false;

  return Math.floor(this.passwordChangedAt.getTime() / 1000) > iatSegundos;
};

/**
 * Devuelve una representación segura del usuario, sin el hash de la contraseña.
 */
UserSchema.methods.toPublico = function toPublico() {
  return {
    _id: this._id,
    nombre: this.nombre,
    email: this.email,
    rol: this.rol,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export default mongoose.model('User', UserSchema);
