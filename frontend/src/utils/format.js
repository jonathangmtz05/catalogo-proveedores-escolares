/** Utilidades de formato compartidas (Intl `es-MX`). */

const FECHA_LARGA = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' });

/** Devuelve una fecha legible o cadena vacía si el valor no es válido. */
export function formatearFecha(valor) {
  if (!valor) return '';

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) return '';

  return FECHA_LARGA.format(fecha);
}

/** Conserva únicamente los dígitos de un teléfono. */
export function soloDigitos(valor = '') {
  return String(valor).replace(/\D/g, '');
}

/** Da formato nacional a un teléfono de 10 dígitos: 871 123 4567. */
export function formatearTelefono(valor = '') {
  const digitos = soloDigitos(valor);

  if (digitos.length === 10) {
    return `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}`;
  }

  if (digitos.length === 12 && digitos.startsWith('52')) {
    return `+52 ${digitos.slice(2, 5)} ${digitos.slice(5, 8)} ${digitos.slice(8)}`;
  }

  return valor;
}

/** Enlace de WhatsApp con lada de México, o `null` si el teléfono no sirve. */
export function enlaceWhatsApp(valor = '') {
  const digitos = soloDigitos(valor);

  if (digitos.length === 10) return `https://wa.me/52${digitos}`;
  if (digitos.length === 12 && digitos.startsWith('52')) return `https://wa.me/${digitos}`;

  return null;
}
