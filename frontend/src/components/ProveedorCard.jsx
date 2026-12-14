import { GIRO_ICONS } from '../constants.js';
import { formatearTelefono } from '../utils/format.js';
import { ButtonLink, Card } from './ui/index.js';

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
    <Card as="article" className="proveedor-card">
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
          Contacta al proveedor para conocer su catálogo y tiempos de entrega.
        </p>
      )}

      <dl className="proveedor-card__datos">
        <div>
          <dt>Teléfono</dt>
          <dd>
            <a href={`tel:${telefono}`}>{formatearTelefono(telefono)}</a>
          </dd>
        </div>
        <div>
          <dt>Correo</dt>
          <dd>
            <a href={`mailto:${emailContacto}`}>{emailContacto}</a>
          </dd>
        </div>
      </dl>

      <ButtonLink to={`/proveedores/${_id}`} variant="ghost" size="small">
        Ver ficha completa
      </ButtonLink>
    </Card>
  );
}
