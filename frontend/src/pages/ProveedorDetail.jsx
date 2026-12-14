import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { DetailSkeleton } from '../components/Skeletons.jsx';
import { Alert, Button, ButtonLink, Card, EmptyState } from '../components/ui/index.js';
import { GIRO_ICONS } from '../constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useToast } from '../hooks/useToast.js';
import { api } from '../services/api.js';
import { enlaceWhatsApp, formatearFecha, formatearTelefono, soloDigitos } from '../utils/format.js';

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
  const toast = useToast();

  const [proveedor, setProveedor] = useState(null);
  const [estado, setEstado] = useState('loading');
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  usePageMeta({
    title: proveedor?.nombreEmpresa ?? 'Ficha del proveedor',
    description: proveedor
      ? `Datos de contacto de ${proveedor.nombreEmpresa}, proveedor de ${proveedor.giro} en ${proveedor.municipio}.`
      : 'Consulta los datos de contacto del proveedor escolar.',
    ogType: 'article',
  });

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

  const cerrarConfirmacion = useCallback(() => {
    setConfirmando(false);
  }, []);

  async function confirmarEliminar() {
    setEliminando(true);
    setDeleteError('');

    try {
      await api.remove(`/proveedores/${id}`);
      toast.success('Proveedor eliminado correctamente');
      navigate('/proveedores', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      toast.error(err.message);
      setEliminando(false);
      setConfirmando(false);
    }
  }

  if (estado === 'loading') {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Link to="/proveedores" className="back-link">
            ← Volver al listado
          </Link>
          <div className="loading-skeletons" role="status">
            <span className="visually-hidden">Cargando ficha del proveedor...</span>
            <DetailSkeleton />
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
          <EmptyState
            icon="🔍"
            title="Proveedor no encontrado"
            titleAs="h1"
            action={
              <ButtonLink to="/proveedores" size="small">
                Ver todos los proveedores
              </ButtonLink>
            }
          >
            <p>El proveedor que buscas no existe o fue eliminado del catálogo.</p>
          </EmptyState>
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
          <Alert
            tone="error"
            title="No se pudo cargar la ficha"
            action={
              <Button variant="ghost" size="small" onClick={reintentar}>
                Reintentar
              </Button>
            }
          >
            <p>{error}</p>
          </Alert>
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
  const actualizado = formatearFecha(updatedAt);
  const whatsapp = enlaceWhatsApp(telefono);

  return (
    <div className="page">
      <div className="container container--narrow">
        <Link to="/proveedores" className="back-link">
          ← Volver al listado
        </Link>

        <Card as="article" className="detail-card">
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
                <a href={`tel:${soloDigitos(telefono)}`}>{formatearTelefono(telefono)}</a>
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
            <ButtonLink href={`tel:${soloDigitos(telefono)}`} size="small">
              Llamar
            </ButtonLink>
            <ButtonLink href={`mailto:${emailContacto}`} variant="ghost" size="small">
              Enviar correo
            </ButtonLink>
            {whatsapp ? (
              <ButtonLink
                href={whatsapp}
                variant="ghost"
                size="small"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir WhatsApp de ${nombreEmpresa}`}
              >
                WhatsApp
              </ButtonLink>
            ) : null}
            {puedeEditar ? (
              <ButtonLink to={`/proveedores/${id}/editar`} variant="ghost" size="small">
                Editar
              </ButtonLink>
            ) : null}
            {isAdmin ? (
              <Button
                variant="danger"
                size="small"
                className="detail-card__delete"
                onClick={() => setConfirmando(true)}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Eliminar proveedor'}
              </Button>
            ) : null}
          </div>

          {deleteError ? (
            <Alert tone="error" className="detail-card__alert">
              <p>{deleteError}</p>
            </Alert>
          ) : null}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmando}
        title="Eliminar proveedor"
        description={`¿Eliminar a "${nombreEmpresa}"? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, eliminar"
        danger
        busy={eliminando}
        onConfirm={confirmarEliminar}
        onCancel={cerrarConfirmacion}
      />
    </div>
  );
}
