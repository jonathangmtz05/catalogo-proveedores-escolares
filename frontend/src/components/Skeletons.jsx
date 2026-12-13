function Linea({ variant = '' }) {
  return (
    <span className={`skeleton skeleton-line ${variant ? `skeleton-line--${variant}` : ''}`} />
  );
}

export function CardSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="skeleton-card__head">
        <span className="skeleton skeleton-avatar" />
        <div className="skeleton-card__title">
          <Linea variant="title" />
          <Linea variant="medium" />
        </div>
      </div>
      <Linea variant="short" />
      <span className="skeleton skeleton-block" />
      <Linea />
      <Linea variant="medium" />
    </div>
  );
}

export function CardsSkeleton({ count = 6 }) {
  return (
    <div className="grid grid--3 proveedores-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, indice) => (
        <CardSkeleton key={indice} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="card detail-card" aria-hidden="true">
      <div className="skeleton-card__head">
        <span className="skeleton skeleton-avatar skeleton-avatar--lg" />
        <div className="skeleton-card__title">
          <Linea variant="short" />
          <Linea variant="title" />
          <Linea variant="medium" />
        </div>
      </div>
      <div className="skeleton-stack">
        <Linea />
        <Linea variant="medium" />
      </div>
      <div className="skeleton-stack skeleton-stack--lg">
        <Linea variant="short" />
        <span className="skeleton skeleton-block" />
        <span className="skeleton skeleton-block" />
      </div>
    </div>
  );
}
