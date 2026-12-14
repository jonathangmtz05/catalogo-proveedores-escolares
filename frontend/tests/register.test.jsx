import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Register from '../src/pages/Register.jsx';

const { registrar } = vi.hoisted(() => ({ registrar: vi.fn() }));

vi.mock('../src/hooks/useAuth.js', () => ({
  useAuth: () => ({ registrar, isAuthenticated: false }),
}));

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/registro']}>
      <Routes>
        <Route path="/registro" element={<Register />} />
        <Route path="/" element={<p>Inicio de la aplicación</p>} />
      </Routes>
    </MemoryRouter>
  );
}

async function llenar({
  nombre = 'Ana Torres',
  email = 'ana@test.mx',
  password = 'Clave12345',
  confirmar = 'Clave12345',
} = {}) {
  await userEvent.type(screen.getByLabelText('Nombre completo'), nombre);
  await userEvent.type(screen.getByLabelText('Correo electrónico'), email);
  await userEvent.type(screen.getByLabelText('Contraseña'), password);
  await userEvent.type(screen.getByLabelText('Confirmar contraseña'), confirmar);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Register', () => {
  it('valida los campos obligatorios antes de llamar a la API', async () => {
    renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El correo es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument();
    expect(screen.getByText('Confirma la contraseña')).toBeInTheDocument();
    expect(registrar).not.toHaveBeenCalled();
  });

  it('impide registrar si las contraseñas no coinciden', async () => {
    renderizar();

    await llenar({ confirmar: 'OtraClave123' });
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(registrar).not.toHaveBeenCalled();
  });

  it('registra con los datos limpios y navega al inicio', async () => {
    registrar.mockResolvedValue({ _id: 'u1' });
    renderizar();

    await llenar({ nombre: '  Ana Torres  ', email: '  ana@test.mx  ' });
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => expect(screen.getByText('Inicio de la aplicación')).toBeInTheDocument());

    expect(registrar).toHaveBeenCalledWith('Ana Torres', 'ana@test.mx', 'Clave12345');
  });

  it('muestra el detalle del servidor por campo cuando la API responde 409', async () => {
    registrar.mockRejectedValue(
      Object.assign(new Error('Ya existe una cuenta con ese correo'), {
        status: 409,
        details: [{ field: 'email', message: 'Ya existe una cuenta con ese correo' }],
      })
    );
    renderizar();

    await llenar();
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya existe una cuenta con ese correo'
    );
    expect(
      screen.getAllByText('Ya existe una cuenta con ese correo').length
    ).toBeGreaterThanOrEqual(2);
  });
});
