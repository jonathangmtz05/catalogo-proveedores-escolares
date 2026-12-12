import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { GIRO_ICONS } from '../constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';

function inicialesDe(nombre = '') {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join('')
    .toUpperCase();
}

export default function ProveedorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [proveedor, setProveedor] = useState(null);
  const [estado, setEstado] = useState('loading');
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [eliminando, setEliminando] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function cargarProveedor() {
      setEstado('loading');
      setError('');

      try {
        const respuesta = await api.get(`/proveedores/${id}`, { signal: controller.signal });
        setProveedor(respuesta.data ?? null);
        setEstado('success');
      } catch (err) {
        if (err.name === 'AbortError') return;

        setError(err.message);
        setEstado(err.status === 404 ? 'notfound' : 'error');
      }
    }

    cargarProveedor();

    return () => controller.abort();
  }, [id, intento]);

  function reintentar() {
    setIntento((valor) => valor + 1);
  }

  async function handleEliminar() {
    const nombre = proveedor?.nombreEmpresa ?? 'este proveedor';

    if (!window.confirm(`¿Eliminar a "${nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setEliminando(true);
    setDeleteError('');

    try {
      await api.remove(`/proveedores/${id}`);
      navigate('/proveedores', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setEliminando(false);
    }
  }

  if (estado === 'loading') {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Link to="/proveedores" className="back-link">
            ← Volver al listado
          </Link>
          <div className="loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <p>Cargando ficha del proveedor...</p>
          </div>
        </div>
      </div>
    );
  }

  if (estado === 'notfound') {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Link to="/proveedores" className="back-link">
            ← Volver al listado
          </Link>
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              🔍
            </span>
            <h1>Proveedor no encontrado</h1>
            <p>El proveedor que buscas no existe o fue eliminado del catálogo.</p>
            <Link to="/proveedores" className="btn btn--primary btn--small">
              Ver todos los proveedores
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (estado === 'error') {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Link to="/proveedores" className="back-link">
            ← Volver al listado
          </Link>
          <div className="alert alert--error" role="alert">
            <div>
              <strong>No se pudo cargar la ficha</strong>
              <p>{error}</p>
            </div>
            <button type="button" className="btn btn--ghost btn--small" onClick={reintentar}>
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!proveedor) return null;

  const {
    nombreEmpresa,
    giro,
    municipio,
    nombreContacto,
    telefono,
    emailContacto,
    direccion,
    descripcion,
    creadoPor,
    updatedAt,
  } = proveedor;

  const puedeEditar = Boolean(user) && (isAdmin || (creadoPor && creadoPor === user._id));
  const actualizado = updatedAt
    ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(new Date(updatedAt))
    : '';

  return (
    <div className="page">
      <div className="container container--narrow">
        <Link to="/proveedores" className="back-link">
          ← Volver al listado
        </Link>

        <article className="card detail-card">
          <header className="detail-card__header">
            <span className="avatar avatar--lg" aria-hidden="true">
              {inicialesDe(nombreEmpresa) || GIRO_ICONS[giro] || '🏫'}
            </span>
            <div>
              <p className="eyebrow">Ficha del proveedor</p>
              <h1>{nombreEmpresa}</h1>
              <p className="detail-card__tags">
                <span className="tag">
                  <span aria-hidden="true">{GIRO_ICONS[giro]}</span> {giro}
                </span>
                <span className="tag">📍 {municipio}</span>
              </p>
            </div>
          </header>

          {descripcion ? (
            <p className="detail-card__descripcion">{descripcion}</p>
          ) : (
            <p className="detail-card__descripcion muted">
              Este proveedor aún no registró una descripción de sus productos o servicios.
            </p>
          )}

          <h2 className="detail-card__subtitle">Datos de contacto</h2>
          <dl className="detail-card__meta">
            <div>
              <dt>Contacto</dt>
              <dd>{nombreContacto}</dd>
            </div>
            <div>
              <dt>Teléfono</dt>
              <dd>
                <a href={`tel:${telefono}`}>{telefono}</a>
              </dd>
            </div>
            <div>
              <dt>Correo</dt>
              <dd>
                <a href={`mailto:${emailContacto}`}>{emailContacto}</a>
              </dd>
            </div>
            <div>
              <dt>Dirección</dt>
              <dd>{direccion}</dd>
            </div>
          </dl>

          {actualizado ? <p className="muted">Última actualización: {actualizado}</p> : null}

          <div className="detail-card__actions">
            <a href={`tel:${telefono}`} className="btn btn--primary btn--small">
              Llamar
            </a>
            <a href={`mailto:${emailContacto}`} className="btn btn--ghost btn--small">
              Enviar correo
            </a>
            {puedeEditar ? (
              <Link to={`/proveedores/${id}/editar`} className="btn btn--ghost btn--small">
                Editar
              </Link>
            ) : null}
            {isAdmin ? (
              <button
                type="button"
                className="btn btn--danger btn--small detail-card__delete"
                onClick={handleEliminar}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Eliminar proveedor'}
              </button>
            ) : null}
          </div>

          {deleteError ? (
            <div className="alert alert--error detail-card__alert" role="alert">
              <p>{deleteError}</p>
            </div>
          ) : null}
        </article>
      </div>
    </div>
  );
}
