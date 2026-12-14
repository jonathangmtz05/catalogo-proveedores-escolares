import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProveedorForm from '../src/pages/ProveedorForm.jsx';
import { api } from '../src/services/api.js';

const { toast } = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('../src/services/api.js', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}));

vi.mock('../src/hooks/useAuth.js', () => ({
  useAuth: () => ({ user: { _id: 'u1', nombre: 'Ana Torres' }, isAdmin: false }),
}));

vi.mock('../src/hooks/useToast.js', () => ({ useToast: () => toast }));

function renderizar(ruta = '/proveedores/nuevo') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/proveedores/nuevo" element={<ProveedorForm />} />
        <Route path="/proveedores/:id/editar" element={<ProveedorForm />} />
        <Route path="/proveedores/:id" element={<p>Ficha del proveedor</p>} />
      </Routes>
    </MemoryRouter>
  );
}

async function llenarFormulario() {
  await userEvent.type(screen.getByLabelText('Nombre de la empresa *'), 'Distribuidora Escolar');
  await userEvent.selectOptions(screen.getByLabelText('Giro comercial *'), 'Papelería');
  await userEvent.selectOptions(screen.getByLabelText('Municipio *'), 'Torreón');
  await userEvent.type(screen.getByLabelText('Nombre de contacto *'), 'Ana Torres');
  await userEvent.type(screen.getByLabelText('Teléfono *'), '8711234567');
  await userEvent.type(screen.getByLabelText('Correo de contacto *'), 'ana@distribuidora.mx');
  await userEvent.type(screen.getByLabelText('Dirección *'), 'Av. Juárez 123');
  await userEvent.type(screen.getByLabelText(/^Descripción/), 'Material escolar con factura.');
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ProveedorForm', () => {
  it('marca los campos obligatorios y no llama a la API con el formulario vacío', async () => {
    renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Guardar proveedor' }));

    expect(screen.getByText('El nombre de la empresa es obligatorio')).toBeInTheDocument();
    expect(
      screen.getByText('Selecciona un giro comercial', { selector: '.field__error' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Selecciona un municipio', { selector: '.field__error' })
    ).toBeInTheDocument();
    expect(screen.getByText('El nombre de contacto es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El teléfono es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El correo es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La dirección es obligatoria')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('valida el formato del teléfono y del correo', async () => {
    renderizar();

    await userEvent.type(screen.getByLabelText('Teléfono *'), '123');
    await userEvent.type(screen.getByLabelText('Correo de contacto *'), 'correo-invalido');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar proveedor' }));

    expect(screen.getByText('El teléfono debe tener exactamente 10 dígitos')).toBeInTheDocument();
    expect(screen.getByText('Escribe un correo válido')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('envía el alta limpia y navega a la ficha', async () => {
    api.post.mockResolvedValue({ success: true, data: { _id: 'p1' } });
    renderizar();

    await llenarFormulario();
    await userEvent.click(screen.getByRole('button', { name: 'Guardar proveedor' }));

    await waitFor(() => expect(screen.getByText('Ficha del proveedor')).toBeInTheDocument());

    expect(api.post).toHaveBeenCalledWith('/proveedores', {
      nombreEmpresa: 'Distribuidora Escolar',
      giro: 'Papelería',
      municipio: 'Torreón',
      nombreContacto: 'Ana Torres',
      telefono: '8711234567',
      emailContacto: 'ana@distribuidora.mx',
      direccion: 'Av. Juárez 123',
      descripcion: 'Material escolar con factura.',
    });
    expect(toast.success).toHaveBeenCalledWith('Proveedor registrado correctamente');
  });

  it('carga los datos en edición y guarda con PUT', async () => {
    api.get.mockResolvedValue({
      success: true,
      data: {
        _id: 'p1',
        nombreEmpresa: 'Papelería La Laguna',
        giro: 'Papelería',
        municipio: 'Torreón',
        nombreContacto: 'Ana Torres',
        telefono: '8711234567',
        emailContacto: 'ana@papelerialalaguna.mx',
        direccion: 'Av. Juárez 123',
        descripcion: 'Descripción original',
      },
    });
    api.put.mockResolvedValue({ success: true, data: { _id: 'p1' } });

    renderizar('/proveedores/p1/editar');

    await waitFor(() =>
      expect(screen.getByLabelText('Nombre de la empresa *')).toHaveValue('Papelería La Laguna')
    );
    expect(api.get).toHaveBeenCalledWith('/proveedores/p1');

    await userEvent.clear(screen.getByLabelText(/^Descripción/));
    await userEvent.type(screen.getByLabelText(/^Descripción/), 'Descripción actualizada');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(screen.getByText('Ficha del proveedor')).toBeInTheDocument());

    expect(api.put).toHaveBeenCalledWith(
      '/proveedores/p1',
      expect.objectContaining({ descripcion: 'Descripción actualizada' })
    );
    expect(toast.success).toHaveBeenCalledWith('Cambios guardados correctamente');
  });

  it('muestra el error del servidor por campo cuando la API responde 400', async () => {
    api.post.mockRejectedValue(
      Object.assign(new Error('Los datos enviados no son válidos'), {
        status: 400,
        details: [{ field: 'nombreEmpresa', message: 'Ya existe un proveedor con ese nombre' }],
      })
    );
    renderizar();

    await llenarFormulario();
    await userEvent.click(screen.getByRole('button', { name: 'Guardar proveedor' }));

    expect(await screen.findByText('Ya existe un proveedor con ese nombre')).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalled();
  });
});
