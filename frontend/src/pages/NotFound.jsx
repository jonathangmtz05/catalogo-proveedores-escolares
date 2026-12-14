import { ButtonLink } from '../components/ui/index.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function NotFound() {
  usePageMeta({
    title: 'Página no encontrada',
    description: 'La ruta solicitada no existe en el catálogo de proveedores escolares.',
  });

  return (
    <div className="page">
      <div className="container container--narrow">
        <section className="not-found">
          <p className="not-found__code">404</p>
          <h1>No encontramos esta página</h1>
          <p className="muted">
            La ruta que buscas no existe o fue movida. Regresa al directorio para seguir explorando
            proveedores escolares.
          </p>
          <div className="not-found__actions">
            <ButtonLink to="/">Ir al inicio</ButtonLink>
            <ButtonLink to="/proveedores" variant="ghost">
              Ver proveedores
            </ButtonLink>
          </div>
        </section>
      </div>
    </div>
  );
}
