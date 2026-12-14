/** Contenedor base con borde, radio y sombra del sistema de diseño. */
export function Card({ as: Componente = 'div', className = '', ...props }) {
  return <Componente className={`card ${className}`.trim()} {...props} />;
}
