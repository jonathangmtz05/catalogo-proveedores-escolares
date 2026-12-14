import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { Modal } from '../src/components/ui/index.js';

function Demostracion() {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}>
        Abrir diálogo
      </button>
      <Modal
        open={abierto}
        labelledBy="demo-titulo"
        describedBy="demo-descripcion"
        onClose={() => setAbierto(false)}
      >
        <h2 id="demo-titulo">Confirmar acción</h2>
        <p id="demo-descripcion">Esta acción no se puede deshacer.</p>
        <button type="button">Primero</button>
        <button type="button">Segundo</button>
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('enfoca el primer control y atrapa el foco con Tab', async () => {
    render(<Demostracion />);

    await userEvent.click(screen.getByRole('button', { name: 'Abrir diálogo' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Primero' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Segundo' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Primero' })).toHaveFocus();

    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Segundo' })).toHaveFocus();
  });

  it('cierra con Escape y devuelve el foco al disparador', async () => {
    render(<Demostracion />);

    const disparador = screen.getByRole('button', { name: 'Abrir diálogo' });
    await userEvent.click(disparador);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(disparador).toHaveFocus();
  });
});
