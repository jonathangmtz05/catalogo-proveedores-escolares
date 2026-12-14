import { render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { usePageMeta } from '../src/hooks/usePageMeta.js';

function Pagina({ title, description }) {
  usePageMeta({ title, description });

  return null;
}

function meta(attr, clave) {
  return document.head.querySelector(`meta[${attr}="${clave}"]`)?.getAttribute('content');
}

afterEach(() => {
  document.title = '';
});

describe('usePageMeta', () => {
  it('actualiza el título con el sufijo del sitio', () => {
    render(<Pagina title="Proveedores escolares" description="Directorio regional." />);

    expect(document.title).toBe('Proveedores escolares | Catálogo de Proveedores Escolares');
    expect(meta('property', 'og:title')).toBe(document.title);
    expect(meta('name', 'twitter:title')).toBe(document.title);
  });

  it('sincroniza la descripción y los metadatos sociales', () => {
    render(<Pagina title="Inicio" description="Proveedores de la Comarca Lagunera." />);

    expect(meta('name', 'description')).toBe('Proveedores de la Comarca Lagunera.');
    expect(meta('property', 'og:description')).toBe('Proveedores de la Comarca Lagunera.');
    expect(meta('name', 'twitter:description')).toBe('Proveedores de la Comarca Lagunera.');
    expect(meta('property', 'og:locale')).toBe('es_MX');
    expect(meta('name', 'twitter:card')).toBe('summary');
  });
});
