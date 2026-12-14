import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProveedorDetail from '../src/pages/ProveedorDetail.jsx';
import { api } from '../src/services/api.js';

const { auth } = vi.hoisted(() => ({
  auth: { user: null, isAdmin: false },
}));

const PROVEEDOR = {
  _id: 'p1',
  nombreEmpresa: 'Papelería La Laguna',
  giro: 'Papelería',
  municipio: 'Torreón',
  nombreContacto: 'Ana Torres',
  telefono: '8711234567',
  emailContacto: 'ana@papelerialalaguna.mx',
  direccion: 'Av. Juárez 123',
  descripcion: 'Material didáctico.',
  creadoPor: 'u1',
  updatedAt: '2026-01-15T12:00:00',
};

vi.mock('../src/services/api.js', () => ({
  api: { get: vi.fn(), remove: vi.fn() },
}));

vi.mock('../src/hooks/useAuth.js', () => ({ useAuth: () => auth }));

vi.mock('../src/hooks/useToast.js', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn() }),
}));

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/proveedores/p1']}>
      <Routes>
        <Route path="/proveedores/:id" element={<ProveedorDetail />} />
        <Route path="/proveedores" element={<p>Listado de proveedores</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  auth.user = null;
  auth.isAdmin = false;
  api.get.mockResolvedValue({ success: true, data: PROVEEDOR });
});

describe('ProveedorDetail', () => {
  it('pinta la ficha con teléfono formateado, fecha y enlace de WhatsApp', async () => {
    renderizar();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Papelería La Laguna' })
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: '871 123 4567' })).toHaveAttribute(
      'href',
      'tel:8711234567'
    );
    expect(
      screen.getByRole('link', { name: 'Abrir WhatsApp de Papelería La Laguna' })
    ).toHaveAttribute('href', 'https://wa.me/528711234567');
    expect(screen.getByText(/15 de enero de 2026/)).toBeInTheDocument();
  });

  it('oculta las acciones de edición y borrado a quien no es dueño ni admin', async () => {
    auth.user = { _id: 'otro', nombre: 'Otra Persona' };

    renderizar();

    await screen.findByRole('heading', { level: 1, name: 'Papelería La Laguna' });

    expect(screen.queryByRole('link', { name: 'Editar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Eliminar proveedor' })).not.toBeInTheDocument();
  });

  it('permite al admin confirmar el borrado con un diálogo accesible', async () => {
    auth.user = { _id: 'admin1', nombre: 'Admin' };
    auth.isAdmin = true;

    renderizar();

    const eliminar = await screen.findByRole('button', { name: 'Eliminar proveedor' });
    await userEvent.click(eliminar);

    const dialogo = screen.getByRole('dialog');
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(eliminar).toHaveFocus();
    expect(api.remove).not.toHaveBeenCalled();
  });
});
