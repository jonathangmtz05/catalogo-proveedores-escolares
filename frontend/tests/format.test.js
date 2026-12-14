import { describe, expect, it } from 'vitest';

import {
  enlaceWhatsApp,
  formatearFecha,
  formatearTelefono,
  soloDigitos,
} from '../src/utils/format.js';

describe('utilidades de formato', () => {
  it('formatea teléfonos nacionales de 10 dígitos', () => {
    expect(formatearTelefono('8711234567')).toBe('871 123 4567');
    expect(formatearTelefono('871-123-4567')).toBe('871 123 4567');
  });

  it('reconoce teléfonos con lada de México y conserva valores raros', () => {
    expect(formatearTelefono('528711234567')).toBe('+52 871 123 4567');
    expect(formatearTelefono('12345')).toBe('12345');
    expect(formatearTelefono('')).toBe('');
  });

  it('extrae solo dígitos para los enlaces tel:', () => {
    expect(soloDigitos('(871) 123-4567')).toBe('8711234567');
    expect(soloDigitos(undefined)).toBe('');
  });

  it('genera enlaces de WhatsApp solo con teléfonos válidos', () => {
    expect(enlaceWhatsApp('8711234567')).toBe('https://wa.me/528711234567');
    expect(enlaceWhatsApp('528711234567')).toBe('https://wa.me/528711234567');
    expect(enlaceWhatsApp('123')).toBeNull();
    expect(enlaceWhatsApp('')).toBeNull();
  });

  it('formatea fechas en español y descarta valores inválidos', () => {
    expect(formatearFecha('2026-01-15T12:00:00')).toBe('15 de enero de 2026');
    expect(formatearFecha('no-es-fecha')).toBe('');
    expect(formatearFecha(null)).toBe('');
  });
});
