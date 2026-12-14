/**
 * Estado vacío reutilizable. `titleAs` permite usar `h1` cuando la vista
 * completa es un “no encontrado”.
 */
export function EmptyState({
  icon,
  title,
  titleAs: Encabezado = 'h2',
  action,
  className = '',
  children,
}) {
  return (
    <div className={`empty-state ${className}`.trim()}>
      {icon ? (
        <span className="empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <Encabezado>{title}</Encabezado>
      {children ? <div className="empty-state__body">{children}</div> : null}
      {action}
    </div>
  );
}
