const VARIANTES = {
  primary: 'btn--primary',
  ghost: 'btn--ghost',
  danger: 'btn--danger',
  accent: 'btn--accent',
};

const TAMANOS = {
  small: 'btn--small',
};

export function clasesBoton({ variant = 'primary', size, className = '' } = {}) {
  return ['btn', VARIANTES[variant] ?? VARIANTES.primary, TAMANOS[size], className]
    .filter(Boolean)
    .join(' ');
}
