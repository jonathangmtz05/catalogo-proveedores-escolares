/**
 * Mensaje de estado. Los errores usan `role="alert"` (interrumpe) y el resto
 * `role="status"` (anuncia sin interrumpir).
 */
export function Alert({ tone = 'info', title, action, className = '', children }) {
  return (
    <div
      className={`alert alert--${tone} ${className}`.trim()}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <div className="alert__content">
        {title ? <strong>{title}</strong> : null}
        {children}
      </div>
      {action}
    </div>
  );
}
