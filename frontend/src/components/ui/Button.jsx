import { Link } from 'react-router-dom';

import { clasesBoton } from './buttonClasses.js';

/** Botón nativo con las variantes visuales del sistema de diseño. */
export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={clasesBoton({ variant, size, className })} {...props} />;
}

/** Enlace con apariencia de botón: usa `href` para destinos externos. */
export function ButtonLink({ to, href, variant, size, className, ...props }) {
  const clases = clasesBoton({ variant, size, className });

  if (href) {
    return <a href={href} className={clases} {...props} />;
  }

  return <Link to={to} className={clases} {...props} />;
}
