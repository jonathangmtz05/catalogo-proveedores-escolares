/** Etiqueta compacta para roles y estados. */
export function Badge({ className = '', children, ...props }) {
  return (
    <span className={`badge ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}
