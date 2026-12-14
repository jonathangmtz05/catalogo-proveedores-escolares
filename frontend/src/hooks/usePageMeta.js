import { useEffect } from 'react';

const SUFIJO = 'Catálogo de Proveedores Escolares';

function actualizarMeta(attr, clave, contenido) {
  if (!contenido) return;

  let elemento = document.head.querySelector(`meta[${attr}="${clave}"]`);

  if (!elemento) {
    elemento = document.createElement('meta');
    elemento.setAttribute(attr, clave);
    document.head.appendChild(elemento);
  }

  elemento.setAttribute('content', contenido);
}

/**
 * Mantiene el título de la pestaña y los metadatos sociales de cada ruta.
 * Se llama desde las páginas para que el título refleje la vista actual.
 */
export function usePageMeta({ title, description, ogType = 'website' } = {}) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | ${SUFIJO}`;
      actualizarMeta('property', 'og:title', document.title);
      actualizarMeta('name', 'twitter:title', document.title);
    }

    if (description) {
      actualizarMeta('name', 'description', description);
      actualizarMeta('property', 'og:description', description);
      actualizarMeta('name', 'twitter:description', description);
    }

    actualizarMeta('property', 'og:type', ogType);
    actualizarMeta('property', 'og:locale', 'es_MX');
    actualizarMeta('name', 'twitter:card', 'summary');
  }, [title, description, ogType]);
}
