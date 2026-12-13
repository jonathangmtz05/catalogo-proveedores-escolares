import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import ProveedorCard from '../components/ProveedorCard.jsx';
import { CardsSkeleton } from '../components/Skeletons.jsx';
import { GIROS, MUNICIPIOS } from '../constants.js';
import { api } from '../services/api.js';

function SelectFilter({ label, value, options, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Todos</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

const ORDENES = [
  { value: 'nombre', label: 'Nombre (A-Z)' },
  { value: '-nombre', label: 'Nombre (Z-A)' },
  { value: 'recientes', label: 'Más recientes' },
  { value: 'antiguos', label: 'Más antiguos' },
];

const POR_PAGINA = 12;

function Paginacion({ page, pages, onChange }) {
  if (pages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Paginación del listado">
      <button
        type="button"
        className="btn btn--ghost btn--small"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        ← Anterior
      </button>
      <span className="pagination__info" aria-live="polite">
        Página {page} de {pages}
      </span>
      <button
        type="button"
        className="btn btn--ghost btn--small"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
      >
        Siguiente →
      </button>
    </nav>
  );
}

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
          <Link to="/proveedores/nuevo" className="btn btn--primary btn--small">
            Agregar proveedor
          </Link>
        </header>

        <section className="filters" aria-label="Filtros de búsqueda">
          <label className="field field--search">
            <span>Buscar</span>
            <input
              type="search"
              value={busqueda}
              placeholder="Nombre, contacto o descripción"
              maxLength={80}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </label>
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
          <label className="field">
            <span>Ordenar por</span>
            <select value={sort} onChange={(event) => updateFilter('sort', event.target.value)}>
              {ORDENES.map((orden) => (
                <option key={orden.value} value={orden.value}>
                  {orden.label}
                </option>
              ))}
            </select>
          </label>
          {hasFilters ? (
            <button
              type="button"
              className="btn btn--ghost btn--small filters__clear"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          ) : null}
        </section>

        {estado === 'loading' ? (
          <div className="loading-skeletons" role="status">
            <span className="visually-hidden">Buscando proveedores...</span>
            <CardsSkeleton />
          </div>
        ) : null}

        {estado === 'error' ? (
          <div className="alert alert--error" role="alert">
            <div>
              <strong>No se pudieron cargar los proveedores</strong>
              <p>{error}</p>
            </div>
            <button type="button" className="btn btn--ghost btn--small" onClick={reintentar}>
              Reintentar
            </button>
          </div>
        ) : null}

        {estado === 'success' ? (
          <>
            <div className="results-bar">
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
                <Paginacion
                  page={page}
                  pages={meta.pages}
                  onChange={(nueva) => updateFilter('page', nueva > 1 ? String(nueva) : '')}
                />
              </>
            ) : (
              <div className="empty-state">
                <span className="empty-state__icon" aria-hidden="true">
                  🗂️
                </span>
                <h2>No se encontraron proveedores</h2>
                <p>
                  {hasFilters
                    ? 'Prueba con otra búsqueda, municipio o giro comercial, o limpia los filtros para ver todo.'
                    : soloMios
                      ? 'Todavía no has registrado ningún proveedor.'
                      : 'Todavía no hay proveedores registrados en el catálogo.'}
                </p>
                {hasFilters ? (
                  <button
                    type="button"
                    className="btn btn--primary btn--small"
                    onClick={limpiarFiltros}
                  >
                    Ver todos los proveedores
                  </button>
                ) : (
                  <Link
                    to={soloMios ? '/proveedores/nuevo' : '/'}
                    className="btn btn--ghost btn--small"
                  >
                    {soloMios ? 'Agregar mi primer proveedor' : 'Volver al inicio'}
                  </Link>
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
