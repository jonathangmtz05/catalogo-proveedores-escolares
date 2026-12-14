import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import ProveedorCard from '../components/ProveedorCard.jsx';
import { CardsSkeleton } from '../components/Skeletons.jsx';
import {
  Alert,
  Button,
  ButtonLink,
  EmptyState,
  FormField,
  Pagination,
} from '../components/ui/index.js';
import { GIROS, MUNICIPIOS } from '../constants.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';

function SelectFilter({ label, value, options, onChange }) {
  return (
    <FormField label={label}>
      {(props) => (
        <select {...props} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Todos</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </FormField>
  );
}

const ORDENES = [
  { value: 'nombre', label: 'Nombre (A-Z)' },
  { value: '-nombre', label: 'Nombre (Z-A)' },
  { value: 'recientes', label: 'Más recientes' },
  { value: 'antiguos', label: 'Más antiguos' },
];

const POR_PAGINA = 12;

export default function ProveedoresList({ soloMios = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const giro = searchParams.get('giro') ?? '';
  const municipio = searchParams.get('municipio') ?? '';
  const q = searchParams.get('q') ?? '';
  const sort = searchParams.get('sort') ?? 'nombre';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [busqueda, setBusqueda] = useState(q);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });

  const [proveedores, setProveedores] = useState([]);
  const [estado, setEstado] = useState('loading');
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  const hasFilters = Boolean(giro || municipio || q);

  usePageMeta({
    title: soloMios ? 'Mis proveedores' : 'Proveedores escolares',
    description: soloMios
      ? 'Administra los proveedores escolares que registraste en el catálogo.'
      : 'Explora y filtra proveedores escolares de Torreón, Gómez Palacio, Lerdo y Matamoros.',
  });

  useEffect(() => {
    const controller = new AbortController();

    async function cargarProveedores() {
      setEstado('loading');
      setError('');

      const params = new URLSearchParams();

      if (municipio) params.set('municipio', municipio);
      if (giro) params.set('giro', giro);
      if (q) params.set('q', q);
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', String(POR_PAGINA));

      const base = soloMios ? '/proveedores/mios' : '/proveedores';

      try {
        const respuesta = await api.get(`${base}?${params.toString()}`, {
          signal: controller.signal,
        });
        setProveedores(respuesta.data ?? []);
        setMeta({ total: respuesta.total ?? 0, pages: respuesta.pages ?? 1 });
        setEstado('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setEstado('error');
      }
    }

    cargarProveedores();

    return () => controller.abort();
  }, [municipio, giro, q, sort, page, soloMios, intento]);

  // Búsqueda con retraso: actualiza la URL 350 ms después de dejar de escribir.
  useEffect(() => {
    const actual = searchParams.get('q') ?? '';
    const texto = busqueda.trim();
    if (texto === actual) return undefined;

    const temporizador = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (texto) next.set('q', texto);
      else next.delete('q');
      next.delete('page');
      setSearchParams(next, { replace: true });
    }, 350);

    return () => clearTimeout(temporizador);
  }, [busqueda, searchParams, setSearchParams]);

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams);

    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }

    // Cambiar un filtro u orden siempre regresa a la primera página.
    if (name !== 'page') next.delete('page');

    setSearchParams(next, { replace: true });
  }

  function limpiarFiltros() {
    setBusqueda('');
    setSearchParams({}, { replace: true });
  }

  function reintentar() {
    setIntento((valor) => valor + 1);
  }

  const resumen = [q ? `“${q}”` : '', municipio, giro].filter(Boolean).join(' · ');

  return (
    <div className="page">
      <div className="container">
        <header className="page__header">
          <p className="eyebrow">{soloMios ? 'Mi cuenta' : 'Directorio'}</p>
          <h1>{soloMios ? 'Mis proveedores' : 'Proveedores escolares'}</h1>
          <p className="muted">
            {soloMios
              ? 'Aquí aparecen los proveedores que tú registraste. Puedes editarlos cuando quieras.'
              : 'Busca por nombre o filtra por municipio y giro comercial para encontrar el proveedor que tu escuela necesita.'}
          </p>
          <ButtonLink to="/proveedores/nuevo" size="small">
            Agregar proveedor
          </ButtonLink>
        </header>

        <section className="filters" aria-label="Filtros de búsqueda">
          <FormField label="Buscar" className="field--search">
            {(props) => (
              <input
                {...props}
                type="search"
                value={busqueda}
                placeholder="Nombre, contacto o descripción"
                maxLength={80}
                onChange={(event) => setBusqueda(event.target.value)}
              />
            )}
          </FormField>
          <SelectFilter
            label="Municipio"
            value={municipio}
            options={MUNICIPIOS}
            onChange={(value) => updateFilter('municipio', value)}
          />
          <SelectFilter
            label="Giro comercial"
            value={giro}
            options={GIROS}
            onChange={(value) => updateFilter('giro', value)}
          />
          <FormField label="Ordenar por">
            {(props) => (
              <select
                {...props}
                value={sort}
                onChange={(event) => updateFilter('sort', event.target.value)}
              >
                {ORDENES.map((orden) => (
                  <option key={orden.value} value={orden.value}>
                    {orden.label}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          {hasFilters ? (
            <Button
              variant="ghost"
              size="small"
              className="filters__clear"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </Button>
          ) : null}
        </section>

        {estado === 'loading' ? (
          <div className="loading-skeletons" role="status">
            <span className="visually-hidden">Buscando proveedores...</span>
            <CardsSkeleton />
          </div>
        ) : null}

        {estado === 'error' ? (
          <Alert
            tone="error"
            title="No se pudieron cargar los proveedores"
            action={
              <Button variant="ghost" size="small" onClick={reintentar}>
                Reintentar
              </Button>
            }
          >
            <p>{error}</p>
          </Alert>
        ) : null}

        {estado === 'success' ? (
          <>
            <div className="results-bar" aria-live="polite">
              <p>
                <strong>{meta.total}</strong>{' '}
                {meta.total === 1 ? 'proveedor encontrado' : 'proveedores encontrados'}
                {resumen ? ` · ${resumen}` : ''}
              </p>
            </div>

            {proveedores.length > 0 ? (
              <>
                <div className="grid grid--3 proveedores-grid">
                  {proveedores.map((proveedor) => (
                    <ProveedorCard key={proveedor._id} proveedor={proveedor} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  pages={meta.pages}
                  onChange={(nueva) => updateFilter('page', nueva > 1 ? String(nueva) : '')}
                />
              </>
            ) : (
              <EmptyState
                icon="🗂️"
                title="No se encontraron proveedores"
                action={
                  hasFilters ? (
                    <Button size="small" onClick={limpiarFiltros}>
                      Ver todos los proveedores
                    </Button>
                  ) : (
                    <ButtonLink
                      to={soloMios ? '/proveedores/nuevo' : '/'}
                      variant="ghost"
                      size="small"
                    >
                      {soloMios ? 'Agregar mi primer proveedor' : 'Volver al inicio'}
                    </ButtonLink>
                  )
                }
              >
                <p>
                  {hasFilters
                    ? 'Prueba con otra búsqueda, municipio o giro comercial, o limpia los filtros para ver todo.'
                    : soloMios
                      ? 'Todavía no has registrado ningún proveedor.'
                      : 'Todavía no hay proveedores registrados en el catálogo.'}
                </p>
              </EmptyState>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
