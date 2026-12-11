import { Link, useParams } from 'react-router-dom';

export default function ProveedorDetail() {
  const { id } = useParams();

  return (
    <div className="page">
      <div className="container container--narrow">
        <Link to="/proveedores" className="back-link">
          ← Volver al listado
        </Link>

        <article className="card detail-card">
          <p className="eyebrow">Ficha del proveedor</p>
          <h1>Detalle en preparacion</h1>
          <p className="muted">
            La informacion completa de contacto se cargara desde la API en la Fase 2.
          </p>
          <dl className="detail-card__meta">
            <div>
              <dt>Identificador</dt>
              <dd>
                <code>{id}</code>
              </dd>
            </div>
            <div>
              <dt>Endpoint previsto</dt>
              <dd>
                <code>GET /api/proveedores/{id}</code>
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </div>
  );
}
