import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { DetailSkeleton } from '../components/Skeletons.jsx';
import { Alert, Button, ButtonLink, FormField } from '../components/ui/index.js';
import { GIROS, MUNICIPIOS } from '../constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useToast } from '../hooks/useToast.js';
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
    errores.telefono = 'El teléfono es obligatorio';
  } else if (!TELEFONO_REGEX.test(datos.telefono.trim())) {
    errores.telefono = 'El teléfono debe tener exactamente 10 dígitos';
  }

  if (!datos.emailContacto.trim()) {
    errores.emailContacto = 'El correo es obligatorio';
  } else if (!EMAIL_REGEX.test(datos.emailContacto.trim())) {
    errores.emailContacto = 'Escribe un correo válido';
  }

  if (!datos.direccion.trim()) {
    errores.direccion = 'La dirección es obligatoria';
  }

  if (datos.descripcion.trim().length > 500) {
    errores.descripcion = 'La descripción no puede exceder 500 caracteres';
  }

  return errores;
}

export default function ProveedorForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const esEdicion = Boolean(id);

  const [datos, setDatos] = useState(CAMPOS_INICIALES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(esEdicion);
  const [loadError, setLoadError] = useState('');
  const formRef = useRef(null);

  usePageMeta({
    title: esEdicion ? 'Editar proveedor' : 'Registrar proveedor',
    description: esEdicion
      ? 'Actualiza los datos de contacto de un proveedor escolar.'
      : 'Publica un proveedor escolar en el catálogo de la Comarca Lagunera.',
  });

  useEffect(() => {
    if (!esEdicion) return undefined;

    let activo = true;

    api
      .get(`/proveedores/${id}`)
      .then((respuesta) => {
        if (!activo) return;
        setDatos({ ...CAMPOS_INICIALES, ...respuesta.data });
      })
      .catch((err) => {
        if (!activo) return;
        setLoadError(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [id, esEdicion]);

  function actualizar(campo, valor) {
    setDatos((previo) => ({ ...previo, [campo]: valor }));
  }

  function enfocarPrimerError() {
    requestAnimationFrame(() => {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const errores = validarCampos(datos);
    setFieldErrors(errores);

    if (Object.keys(errores).length > 0) {
      enfocarPrimerError();
      return;
    }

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

      const respuesta = esEdicion
        ? await api.put(`/proveedores/${id}`, payload)
        : await api.post('/proveedores', payload);

      toast.success(
        esEdicion ? 'Cambios guardados correctamente' : 'Proveedor registrado correctamente'
      );
      navigate(`/proveedores/${respuesta.data._id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      if (Array.isArray(err.details)) {
        setFieldErrors(
          Object.fromEntries(err.details.map((detalle) => [detalle.field, detalle.message]))
        );
        enfocarPrimerError();
      }
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Link to="/proveedores" className="back-link">
            ← Volver al listado
          </Link>
          <div className="loading-skeletons" role="status">
            <span className="visually-hidden">Cargando proveedor...</span>
            <DetailSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Link to="/proveedores" className="back-link">
            ← Volver al listado
          </Link>
          <Alert tone="error" title="No se pudo cargar el proveedor">
            <p>{loadError}</p>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container container--narrow">
        <Link to={esEdicion ? `/proveedores/${id}` : '/proveedores'} className="back-link">
          ← Volver {esEdicion ? 'a la ficha' : 'al listado'}
        </Link>

        <section className="card detail-card">
          <p className="eyebrow">{esEdicion ? 'Edición de proveedor' : 'Alta de proveedor'}</p>
          <h1>{esEdicion ? 'Editar proveedor' : 'Registrar proveedor'}</h1>
          <p className="muted">
            {esEdicion
              ? 'Actualiza los datos de contacto del proveedor. Los campos marcados con * son obligatorios.'
              : 'Publica los datos de contacto de un proveedor escolar. Los campos marcados con * son obligatorios.'}
            {user ? ` Sesión de ${user.nombre}.` : ''}
          </p>

          <form ref={formRef} className="form-grid" onSubmit={handleSubmit} noValidate>
            {error ? (
              <Alert tone="error" className="form-grid__full">
                <p>{error}</p>
              </Alert>
            ) : null}

            <FormField
              label="Nombre de la empresa *"
              error={fieldErrors.nombreEmpresa}
              className="form-grid__full"
            >
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={datos.nombreEmpresa}
                  onChange={(event) => actualizar('nombreEmpresa', event.target.value)}
                  placeholder="Papelería La Laguna"
                />
              )}
            </FormField>

            <FormField label="Giro comercial *" error={fieldErrors.giro}>
              {(props) => (
                <select
                  {...props}
                  value={datos.giro}
                  onChange={(event) => actualizar('giro', event.target.value)}
                >
                  <option value="">Selecciona un giro</option>
                  {GIROS.map((giro) => (
                    <option key={giro} value={giro}>
                      {giro}
                    </option>
                  ))}
                </select>
              )}
            </FormField>

            <FormField label="Municipio *" error={fieldErrors.municipio}>
              {(props) => (
                <select
                  {...props}
                  value={datos.municipio}
                  onChange={(event) => actualizar('municipio', event.target.value)}
                >
                  <option value="">Selecciona un municipio</option>
                  {MUNICIPIOS.map((municipio) => (
                    <option key={municipio} value={municipio}>
                      {municipio}
                    </option>
                  ))}
                </select>
              )}
            </FormField>

            <FormField label="Nombre de contacto *" error={fieldErrors.nombreContacto}>
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={datos.nombreContacto}
                  onChange={(event) => actualizar('nombreContacto', event.target.value)}
                  placeholder="Ana Torres"
                />
              )}
            </FormField>

            <FormField label="Teléfono *" error={fieldErrors.telefono}>
              {(props) => (
                <input
                  {...props}
                  type="tel"
                  inputMode="numeric"
                  value={datos.telefono}
                  onChange={(event) => actualizar('telefono', event.target.value)}
                  placeholder="8711234567"
                />
              )}
            </FormField>

            <FormField
              label="Correo de contacto *"
              error={fieldErrors.emailContacto}
              className="form-grid__full"
            >
              {(props) => (
                <input
                  {...props}
                  type="email"
                  value={datos.emailContacto}
                  onChange={(event) => actualizar('emailContacto', event.target.value)}
                  placeholder="contacto@proveedor.mx"
                />
              )}
            </FormField>

            <FormField
              label="Dirección *"
              error={fieldErrors.direccion}
              className="form-grid__full"
            >
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={datos.direccion}
                  onChange={(event) => actualizar('direccion', event.target.value)}
                  placeholder="Av. Juárez 123, Centro"
                />
              )}
            </FormField>

            <FormField
              label="Descripción"
              error={fieldErrors.descripcion}
              hint={`${datos.descripcion.trim().length}/500 caracteres`}
              className="form-grid__full"
            >
              {(props) => (
                <textarea
                  {...props}
                  rows="4"
                  value={datos.descripcion}
                  onChange={(event) => actualizar('descripcion', event.target.value)}
                  placeholder="Productos, servicios, facturación y tiempos de entrega."
                />
              )}
            </FormField>

            <div className="form-actions form-grid__full">
              <Button type="submit" disabled={enviando}>
                {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Guardar proveedor'}
              </Button>
              <ButtonLink to={esEdicion ? `/proveedores/${id}` : '/proveedores'} variant="ghost">
                Cancelar
              </ButtonLink>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
