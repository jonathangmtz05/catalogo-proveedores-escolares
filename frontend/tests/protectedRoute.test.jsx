import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProtectedRoute from '../src/components/ProtectedRoute.jsx';

const mocks = vi.hoisted(() => ({ estado: { user: null, cargando: false } }));

vi.mock('../src/hooks/useAuth.js', () => ({
  useAuth: () => mocks.estado,
}));

function SondaLogin() {
  const location = useLocation();

  return (
    <div>
      <p>Pantalla de login</p>
      <p data-testid="desde">{location.state?.from ?? 'sin-origen'}</p>
    </div>
  );
}

function renderizar({ ruta = '/privada', adminOnly = false } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route
          path="/privada"
          element={
            <ProtectedRoute adminOnly={adminOnly}>
              <p>Contenido privado</p>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<SondaLogin />} />
        <Route path="/" element={<p>Inicio público</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  mocks.estado = { user: null, cargando: false };
});

describe('ProtectedRoute', () => {
  it('muestra el estado de carga mientras valida la sesión', () => {
    mocks.estado = { user: null, cargando: true };

    renderizar();

    expect(screen.getByRole('status')).toHaveTextContent('Verificando sesión');
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
  });

  it('redirige a /login guardando la ruta de origen', () => {
    renderizar({ ruta: '/privada?filtro=torreon' });

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
    expect(screen.getByTestId('desde')).toHaveTextContent('/privada?filtro=torreon');
  });

  it('deja pasar a un usuario autenticado', () => {
    mocks.estado = { user: { _id: 'u1', rol: 'usuario' }, cargando: false };

    renderizar();

    expect(screen.getByText('Contenido privado')).toBeInTheDocument();
  });

  it('bloquea a un usuario sin rol admin cuando la ruta es solo para admin', () => {
    mocks.estado = { user: { _id: 'u1', rol: 'usuario' }, cargando: false };

    renderizar({ adminOnly: true });

    expect(screen.getByText('Inicio público')).toBeInTheDocument();
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
  });

  it('permite a un admin entrar a rutas exclusivas de admin', () => {
    mocks.estado = { user: { _id: 'a1', rol: 'admin' }, cargando: false };

    renderizar({ adminOnly: true });

    expect(screen.getByText('Contenido privado')).toBeInTheDocument();
  });
});
