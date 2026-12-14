import { Button } from './Button.jsx';

/** Paginación accesible con anuncio del cambio de página. */
export function Pagination({ page, pages, onChange, label = 'Paginación del listado' }) {
  if (pages <= 1) return null;

  return (
    <nav className="pagination" aria-label={label}>
      <Button variant="ghost" size="small" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        ← Anterior
      </Button>
      <span className="pagination__info" aria-live="polite">
        Página {page} de {pages}
      </span>
      <Button
        variant="ghost"
        size="small"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
      >
        Siguiente →
      </Button>
    </nav>
  );
}
