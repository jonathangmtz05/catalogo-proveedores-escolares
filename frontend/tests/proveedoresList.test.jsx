import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProveedoresList from '../src/pages/ProveedoresList.jsx';
import { api } from '../src/services/api.js';

vi.mock('../src/services/api.js', () => ({
  api: { get: vi.fn() },
}));

const PROVEEDORES = [
  {
    _id: 'p1',
    nombreEmpresa: 'Papelería La Laguna',
    giro: 'Papelería',
    municipio: 'Torreón',
    telefono: '8711234567',
    emailContacto: 'ana@papelerialalaguna.mx',
    descripcion: 'Material didáctico.',
  },
  {
    _id: 'p2',
    nombreEmpresa: 'Uniformes del Norte',
    giro: 'Uniformes',
    municipio: 'Gómez Palacio',
    telefono: '8719876543',
    emailContacto: 'ventas@uniformesdelnorte.mx',
    descripcion: 'Uniformes escolares.',
  },
];

function SondaRuta() {
  const location = useLocation();

  return <p data-testid="ruta">{`${location.pathname}${location.search}`}</p>;
}

function renderizar(entrada = '/proveedores') {
  return render(
    <MemoryRouter initialEntries={[entrada]}>
      <SondaRuta />
      <Routes>
        <Route path="/proveedores" element={<ProveedoresList />} />
        <Route path="/mis-proveedores" element={<ProveedoresList soloMios />} />
      </Routes>
    </MemoryRouter>
  );
}

function ultimaLlamada() {
  return api.get.mock.calls.at(-1)[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ success: true, data: PROVEEDORES, total: 2, pages: 1 });
});

describe('ProveedoresList', () => {
  it('carga el listado con los parámetros por defecto y pinta las tarjetas', async () => {
    renderizar();

    expect(await screen.findByText('Papelería La Laguna')).toBeInTheDocument();
    expect(screen.getByText('Uniformes del Norte')).toBeInTheDocument();
    expect(screen.getByText(/proveedores encontrados/)).toBeInTheDocument();

    const llamada = ultimaLlamada();
    expect(llamada).toContain('/proveedores?');
    expect(llamada).toContain('limit=12');
    expect(llamada).toContain('sort=nombre');
    expect(llamada).toContain('page=1');
  });

  it('usa /proveedores/mios cuando la vista es "Mis proveedores"', async () => {
    renderizar('/mis-proveedores');

    await screen.findByText('Papelería La Laguna');

    expect(ultimaLlamada()).toContain('/proveedores/mios?');
  });

  it('aplica el filtro de municipio y reinicia la página en la URL', async () => {
    renderizar('/proveedores?page=2');

    await screen.findByText('Papelería La Laguna');

    await userEvent.selectOptions(screen.getByLabelText('Municipio'), 'Torreón');

    await waitFor(() =>
      expect(screen.getByTestId('ruta')).toHaveTextContent('/proveedores?municipio=Torre')
    );
    await waitFor(() => expect(ultimaLlamada()).toContain('municipio=Torre'));
    expect(screen.getByTestId('ruta').textContent).not.toContain('page=2');
  });

  it('busca con retraso y limpia los filtros', async () => {
    renderizar('/proveedores?municipio=Torre%C3%B3n');

    await screen.findByText('Papelería La Laguna');

    await userEvent.type(screen.getByLabelText('Buscar'), 'TecnoAula');

    await waitFor(() => expect(screen.getByTestId('ruta')).toHaveTextContent('q=TecnoAula'), {
      timeout: 2000,
    });
    await waitFor(() => expect(ultimaLlamada()).toContain('q=TecnoAula'));

    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));

    await waitFor(() => expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/proveedores$/));
    await waitFor(() => expect(ultimaLlamada()).not.toContain('municipio='));
  });

  it('muestra el estado vacío cuando no hay resultados', async () => {
    api.get.mockResolvedValue({ success: true, data: [], total: 0, pages: 1 });

    renderizar('/proveedores?q=inexistente');

    expect(await screen.findByText('No se encontraron proveedores')).toBeInTheDocument();
  });

  it('permite reintentar cuando la API falla', async () => {
    api.get.mockRejectedValueOnce(Object.assign(new Error('API caída'), { status: 0 }));

    renderizar();

    expect(await screen.findByText('No se pudieron cargar los proveedores')).toBeInTheDocument();
    expect(screen.getByText('API caída')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Papelería La Laguna')).toBeInTheDocument();
  });
});
