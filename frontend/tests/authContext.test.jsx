import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthProvider } from '../src/context/AuthContext.jsx';
import { useAuth } from '../src/hooks/useAuth.js';
import { api } from '../src/services/api.js';

vi.mock('../src/services/api.js', () => ({
  api: { get: vi.fn(), post: vi.fn() },
}));

const USUARIO = { _id: 'u1', nombre: 'Ana Torres', email: 'ana@test.mx', rol: 'admin' };

function Sonda() {
  const { user, cargando, isAuthenticated, isAdmin, iniciarSesion, logout } = useAuth();

  const estado = cargando
    ? 'cargando'
    : user
      ? `${user.nombre}|${isAdmin ? 'admin' : 'usuario'}`
      : 'anonimo';

  return (
    <div>
      <p data-testid="estado">{estado}</p>
      <p data-testid="autenticado">{String(isAuthenticated)}</p>
      <button type="button" onClick={() => iniciarSesion('ana@test.mx', 'Clave12345')}>
        entrar
      </button>
      <button type="button" onClick={logout}>
        salir
      </button>
    </div>
  );
}

function renderizar() {
  return render(
    <AuthProvider>
      <Sonda />
    </AuthProvider>
  );
}

function errorConEstado(status) {
  return Object.assign(new Error('No autorizado'), { status });
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('AuthContext', () => {
  it('arranca como anónimo cuando no hay sesión guardada', () => {
    renderizar();

    expect(screen.getByTestId('estado')).toHaveTextContent('anonimo');
    expect(screen.getByTestId('autenticado')).toHaveTextContent('false');
    expect(api.get).not.toHaveBeenCalled();
  });

  it('reconstruye la sesión guardada validándola con /auth/me', async () => {
    localStorage.setItem('token', 'token-guardado');
    localStorage.setItem('user', JSON.stringify({ ...USUARIO, rol: 'usuario' }));
    api.get.mockResolvedValue({ success: true, data: USUARIO });

    renderizar();

    expect(screen.getByTestId('estado')).toHaveTextContent('cargando');

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('Ana Torres|admin'));

    expect(api.get).toHaveBeenCalledWith('/auth/me');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(USUARIO);
    expect(screen.getByTestId('autenticado')).toHaveTextContent('true');
  });

  it('cierra la sesión cuando el servidor responde 401 al validar el token', async () => {
    localStorage.setItem('token', 'token-vencido');
    localStorage.setItem('user', JSON.stringify(USUARIO));
    api.get.mockRejectedValue(errorConEstado(401));

    renderizar();

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('anonimo'));

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('mantiene la sesión ante un error de red al validar el token', async () => {
    localStorage.setItem('token', 'token-vigente');
    localStorage.setItem('user', JSON.stringify(USUARIO));
    api.get.mockRejectedValue(errorConEstado(0));

    renderizar();

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('Ana Torres|admin'));

    expect(localStorage.getItem('token')).toBe('token-vigente');
  });

  it('guarda token y usuario al iniciar sesión', async () => {
    api.post.mockResolvedValue({
      success: true,
      data: { token: 'token-nuevo', user: USUARIO },
    });

    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'entrar' }));

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('Ana Torres|admin'));

    expect(api.post).toHaveBeenCalledWith(
      '/auth/login',
      { email: 'ana@test.mx', password: 'Clave12345' },
      { auth: false }
    );
    expect(localStorage.getItem('token')).toBe('token-nuevo');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(USUARIO);
  });

  it('olvida la sesión al cerrar sesión', async () => {
    localStorage.setItem('token', 'token-guardado');
    localStorage.setItem('user', JSON.stringify(USUARIO));
    api.get.mockResolvedValue({ success: true, data: USUARIO });

    renderizar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('Ana Torres|admin'));

    await userEvent.click(screen.getByRole('button', { name: 'salir' }));

    expect(screen.getByTestId('estado')).toHaveTextContent('anonimo');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
