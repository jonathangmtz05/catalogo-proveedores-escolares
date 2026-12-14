import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Navbar from '../src/components/Navbar.jsx';

const { auth } = vi.hoisted(() => ({
  auth: { user: null, isAuthenticated: false, logout: vi.fn() },
}));

vi.mock('../src/hooks/useAuth.js', () => ({ useAuth: () => auth }));

function renderizar() {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );
}

beforeEach(() => {
  auth.user = null;
  auth.isAuthenticated = false;
  auth.logout.mockReset();
});

describe('Navbar', () => {
  it('abre y cierra el menú móvil con el botón', async () => {
    renderizar();

    const toggle = screen.getByRole('button', { name: 'Abrir menú' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle);

    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toHaveClass(
      'navbar__nav--open'
    );
  });

  it('cierra el menú con Escape y devuelve el foco al botón', async () => {
    renderizar();

    const toggle = screen.getByRole('button', { name: 'Abrir menú' });
    await userEvent.click(toggle);
    await userEvent.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(toggle).toHaveFocus();
  });

  it('cierra el menú al navegar a otra ruta', async () => {
    renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));
    await userEvent.click(screen.getByRole('link', { name: 'Proveedores' }));

    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('muestra el nombre y el rol del usuario autenticado', () => {
    auth.user = { _id: 'u1', nombre: 'Ana Torres', email: 'ana@test.mx', rol: 'admin' };
    auth.isAuthenticated = true;

    renderizar();

    expect(screen.getByText('Ana Torres')).toBeInTheDocument();
    expect(screen.getByText('admin')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Salir' })).toBeInTheDocument();
  });
});
