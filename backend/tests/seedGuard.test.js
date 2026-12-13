import { describe, expect, it } from 'vitest';

import { validarEntornoSeed } from '../src/config/seedGuard.js';

describe('validarEntornoSeed', () => {
  it('permite el seed fuera de producción', () => {
    expect(() => validarEntornoSeed({ nodeEnv: 'development' })).not.toThrow();
  });

  it('bloquea el seed en producción sin autorización explícita', () => {
    expect(() =>
      validarEntornoSeed({
        nodeEnv: 'production',
        adminPassword: 'ClaveAdmin123',
        userPassword: 'ClaveUsuario123',
      })
    ).toThrow(/bloqueado en producción/i);
  });

  it('exige contraseñas propias cuando se autoriza en producción', () => {
    expect(() =>
      validarEntornoSeed({
        nodeEnv: 'production',
        allowProd: 'true',
        adminPassword: 'Admin12345',
        userPassword: 'Usuario12345',
      })
    ).toThrow(/demostración/i);
  });

  it('exige contraseñas de al menos 12 caracteres', () => {
    expect(() =>
      validarEntornoSeed({
        nodeEnv: 'production',
        allowProd: 'true',
        adminPassword: 'Corta1',
        userPassword: 'OtraCorta1',
      })
    ).toThrow(/12 caracteres/i);
  });

  it('acepta el seed en producción con autorización y claves seguras', () => {
    expect(() =>
      validarEntornoSeed({
        nodeEnv: 'production',
        allowProd: 'TRUE',
        adminPassword: 'AdminSeguro2026!',
        userPassword: 'UsuarioSeguro2026!',
      })
    ).not.toThrow();
  });
});
