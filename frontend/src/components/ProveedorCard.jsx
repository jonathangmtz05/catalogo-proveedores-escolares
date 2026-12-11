import { Link } from 'react-router-dom';
import { GIRO_ICONS } from '../constants.js';

export default function ProveedorCard({ proveedor }) {
  const { _id, nombreEmpresa, giro, municipio, telefono, emailContacto, descripcion } = proveedor;
  const iniciales = nombreEmpresa
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join('')
    .toUpperCase();

  return (
    <article className="card proveedor-card">
      <div className="proveedor-card__top">
        <span className="avatar" aria-hidden="true">
          {iniciales || GIRO_ICONS[giro] || '🏫'}
        </span>
        <div>
          <h3>{nombreEmpresa}</h3>
          <p className="proveedor-card__giro">
            <span aria-hidden="true">{GIRO_ICONS[giro]}</span> {giro}
          </p>
        </div>
      </div>

      <p className="proveedor-card__municipio">📍 {municipio}</p>

      {descripcion ? (
        <p className="proveedor-card__descripcion">{descripcion}</p>
      ) : (
        <p className="proveedor-card__descripcion muted">
          Contacta al proveedor para conocer su catalogo y tiempos de entrega.
        </p>
      )}

      <dl className="proveedor-card__datos">
        <div>
          <dt>Telefono</dt>
          <dd>{telefono}</dd>
        </div>
        <div>
          <dt>Correo</dt>
          <dd>
            <a href={`mailto:${emailContacto}`}>{emailContacto}</a>
          </dd>
        </div>
      </dl>

      <Link to={`/proveedores/${_id}`} className="btn btn--ghost btn--small">
        Ver ficha completa
      </Link>
    </article>
  );
}
