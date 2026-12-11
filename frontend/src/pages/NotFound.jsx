import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container container--narrow">
        <section className="not-found">
          <p className="not-found__code">404</p>
          <h1>No encontramos esta pagina</h1>
          <p className="muted">
            La ruta que buscas no existe o fue movida. Regresa al directorio para seguir
            explorando proveedores escolares.
          </p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--primary">
              Ir al inicio
            </Link>
            <Link to="/proveedores" className="btn btn--ghost">
              Ver proveedores
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
