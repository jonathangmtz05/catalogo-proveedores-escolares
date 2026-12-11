import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { GIROS, MUNICIPIOS } from '../constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TELEFONO_REGEX = /^\d{10}$/;

const CAMPOS_INICIALES = {
  nombreEmpresa: '',
  giro: '',
  municipio: '',
  nombreContacto: '',
  telefono: '',
  emailContacto: '',
  direccion: '',
  descripcion: '',
};

function validarCampos(datos) {
  const errores = {};

  if (!datos.nombreEmpresa.trim()) {
    errores.nombreEmpresa = 'El nombre de la empresa es obligatorio';
  } else if (datos.nombreEmpresa.trim().length < 3) {
    errores.nombreEmpresa = 'Debe tener al menos 3 caracteres';
  }

  if (!datos.giro) {
    errores.giro = 'Selecciona un giro comercial';
  }

  if (!datos.municipio) {
    errores.municipio = 'Selecciona un municipio';
  }

  if (!datos.nombreContacto.trim()) {
    errores.nombreContacto = 'El nombre de contacto es obligatorio';
  }

  if (!datos.telefono.trim()) {
    errores.telefono = 'El telefono es obligatorio';
  } else if (!TELEFONO_REGEX.test(datos.telefono.trim())) {
    errores.telefono = 'El telefono debe tener exactamente 10 digitos';
  }

  if (!datos.emailContacto.trim()) {
    errores.emailContacto = 'El correo es obligatorio';
  } else if (!EMAIL_REGEX.test(datos.emailContacto.trim())) {
    errores.emailContacto = 'Escribe un correo valido';
  }

  if (!datos.direccion.trim()) {
    errores.direccion = 'La direccion es obligatoria';
  }

  if (datos.descripcion.trim().length > 500) {
    errores.descripcion = 'La descripcion no puede exceder 500 caracteres';
  }

  return errores;
}

function FieldError({ message }) {
  return message ? <small className="field__error">{message}</small> : null;
}

export default function ProveedorForm() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [datos, setDatos] = useState(CAMPOS_INICIALES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function actualizar(campo, valor) {
    setDatos((previo) => ({ ...previo, [campo]: valor }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const errores = validarCampos(datos);
    setFieldErrors(errores);

    if (Object.keys(errores).length > 0) return;

    setEnviando(true);

    try {
      const payload = {
        nombreEmpresa: datos.nombreEmpresa.trim(),
        giro: datos.giro,
        municipio: datos.municipio,
        nombreContacto: datos.nombreContacto.trim(),
        telefono: datos.telefono.trim(),
        emailContacto: datos.emailContacto.trim(),
        direccion: datos.direccion.trim(),
        descripcion: datos.descripcion.trim(),
      };

      const respuesta = await api.post('/proveedores', payload);
      navigate(`/proveedores/${respuesta.data._id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      if (Array.isArray(err.details)) {
        setFieldErrors(
          Object.fromEntries(err.details.map((detalle) => [detalle.field, detalle.message]))
        );
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="page">
      <div className="container container--narrow">
        <Link to="/proveedores" className="back-link">
          ← Volver al listado
        </Link>

        <section className="card detail-card">
          <p className="eyebrow">Alta de proveedor</p>
          <h1>Registrar proveedor</h1>
          <p className="muted">
            Publica los datos de contacto de un proveedor escolar. Los campos marcados con * son
            obligatorios.
            {user ? ` Publicando como ${user.nombre}.` : ''}
          </p>

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="alert alert--error form-grid__full" role="alert">
                <p>{error}</p>
              </div>
            ) : null}

            <label className="field form-grid__full">
              <span>Nombre de la empresa *</span>
              <input
                type="text"
                value={datos.nombreEmpresa}
                onChange={(event) => actualizar('nombreEmpresa', event.target.value)}
                placeholder="Papeleria La Laguna"
                aria-invalid={Boolean(fieldErrors.nombreEmpresa)}
              />
              <FieldError message={fieldErrors.nombreEmpresa} />
            </label>

            <label className="field">
              <span>Giro comercial *</span>
              <select
                value={datos.giro}
                onChange={(event) => actualizar('giro', event.target.value)}
                aria-invalid={Boolean(fieldErrors.giro)}
              >
                <option value="">Selecciona un giro</option>
                {GIROS.map((giro) => (
                  <option key={giro} value={giro}>
                    {giro}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.giro} />
            </label>

            <label className="field">
              <span>Municipio *</span>
              <select
                value={datos.municipio}
                onChange={(event) => actualizar('municipio', event.target.value)}
                aria-invalid={Boolean(fieldErrors.municipio)}
              >
                <option value="">Selecciona un municipio</option>
                {MUNICIPIOS.map((municipio) => (
                  <option key={municipio} value={municipio}>
                    {municipio}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.municipio} />
            </label>

            <label className="field">
              <span>Nombre de contacto *</span>
              <input
                type="text"
                value={datos.nombreContacto}
                onChange={(event) => actualizar('nombreContacto', event.target.value)}
                placeholder="Ana Torres"
                aria-invalid={Boolean(fieldErrors.nombreContacto)}
              />
              <FieldError message={fieldErrors.nombreContacto} />
            </label>

            <label className="field">
              <span>Telefono *</span>
              <input
                type="tel"
                inputMode="numeric"
                value={datos.telefono}
                onChange={(event) => actualizar('telefono', event.target.value)}
                placeholder="8711234567"
                aria-invalid={Boolean(fieldErrors.telefono)}
              />
              <FieldError message={fieldErrors.telefono} />
            </label>

            <label className="field form-grid__full">
              <span>Correo de contacto *</span>
              <input
                type="email"
                value={datos.emailContacto}
                onChange={(event) => actualizar('emailContacto', event.target.value)}
                placeholder="contacto@proveedor.mx"
                aria-invalid={Boolean(fieldErrors.emailContacto)}
              />
              <FieldError message={fieldErrors.emailContacto} />
            </label>

            <label className="field form-grid__full">
              <span>Direccion *</span>
              <input
                type="text"
                value={datos.direccion}
                onChange={(event) => actualizar('direccion', event.target.value)}
                placeholder="Av. Juarez 123, Centro"
                aria-invalid={Boolean(fieldErrors.direccion)}
              />
              <FieldError message={fieldErrors.direccion} />
            </label>

            <label className="field form-grid__full">
              <span>Descripcion</span>
              <textarea
                rows="4"
                value={datos.descripcion}
                onChange={(event) => actualizar('descripcion', event.target.value)}
                placeholder="Productos, servicios, facturacion y tiempos de entrega."
                aria-invalid={Boolean(fieldErrors.descripcion)}
              />
              <small className="field__hint">{datos.descripcion.trim().length}/500 caracteres</small>
              <FieldError message={fieldErrors.descripcion} />
            </label>

            <div className="form-actions form-grid__full">
              <button type="submit" className="btn btn--primary" disabled={enviando}>
                {enviando ? 'Guardando...' : 'Guardar proveedor'}
              </button>
              <Link to="/proveedores" className="btn btn--ghost">
                Cancelar
              </Link>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
