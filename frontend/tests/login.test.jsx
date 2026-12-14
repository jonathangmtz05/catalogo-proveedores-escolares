import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Login from '../src/pages/Login.jsx';

const { iniciarSesion } = vi.hoisted(() => ({ iniciarSesion: vi.fn() }));

vi.mock('../src/hooks/useAuth.js', () => ({
  useAuth: () => ({ iniciarSesion, isAuthenticated: false }),
}));

function SondaDestino() {
  const location = useLocation();

  return <p>Destino: {location.pathname}</p>;
}

function renderizar(entrada = '/login') {
  return render(
    <MemoryRouter initialEntries={[entrada]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/proveedores" element={<SondaDestino />} />
        <Route path="/" element={<SondaDestino />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Login', () => {
  it('valida el correo y la contraseña antes de llamar a la API', async () => {
    renderizar();

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'correo-invalido');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByText('Escribe un correo válido')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument();
    expect(iniciarSesion).not.toHaveBeenCalled();
  });

  it('muestra el mensaje cuando las credenciales son incorrectas', async () => {
    iniciarSesion.mockRejectedValue(
      Object.assign(new Error('Credenciales inválidas'), { status: 401 })
    );
    renderizar();

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@test.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'ClaveIncorrecta1');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales inválidas');
    expect(iniciarSesion).toHaveBeenCalledWith('ana@test.mx', 'ClaveIncorrecta1');
  });

  it('vuelve a la ruta de origen después de iniciar sesión', async () => {
    iniciarSesion.mockResolvedValue({ _id: 'u1' });
    renderizar('/login');

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@test.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave12345');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(screen.getByText('Destino: /')).toBeInTheDocument());
  });
});
