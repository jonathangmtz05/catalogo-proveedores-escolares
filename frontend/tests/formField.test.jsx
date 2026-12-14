import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FormField } from '../src/components/ui/index.js';

function Demostracion({ error, hint }) {
  return (
    <FormField label="Correo electrónico" error={error} hint={hint}>
      {(props) => <input {...props} type="email" />}
    </FormField>
  );
}

describe('FormField', () => {
  it('asocia la etiqueta con el control', () => {
    render(<Demostracion />);

    const entrada = screen.getByLabelText('Correo electrónico');

    expect(entrada).toHaveAttribute('type', 'email');
    expect(entrada).not.toHaveAttribute('aria-invalid');
    expect(entrada).not.toHaveAttribute('aria-describedby');
  });

  it('marca el control como inválido y describe el error', () => {
    render(<Demostracion error="Escribe un correo válido" />);

    const entrada = screen.getByLabelText('Correo electrónico');
    const error = screen.getByText('Escribe un correo válido');

    expect(entrada).toHaveAttribute('aria-invalid', 'true');
    expect(entrada).toHaveAttribute('aria-describedby', error.id);
    expect(error).toHaveAttribute('aria-live', 'polite');
  });

  it('incluye la ayuda y el error en aria-describedby', () => {
    render(<Demostracion error="Correo obligatorio" hint="Usa tu correo institucional" />);

    const entrada = screen.getByLabelText('Correo electrónico');
    const descritos = entrada.getAttribute('aria-describedby').split(' ');

    expect(descritos).toHaveLength(2);
    expect(descritos).toContain(screen.getByText('Usa tu correo institucional').id);
    expect(descritos).toContain(screen.getByText('Correo obligatorio').id);
  });
});
