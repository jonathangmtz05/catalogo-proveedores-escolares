import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import ProveedorCard from '../components/ProveedorCard.jsx';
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

export default function ProveedoresList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const giro = searchParams.get('giro') ?? '';
  const municipio = searchParams.get('municipio') ?? '';

  const [proveedores, setProveedores] = useState([]);
  const [estado, setEstado] = useState('loading');
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  const hasFilters = Boolean(giro || municipio);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarProveedores() {
      setEstado('loading');
      setError('');

      const params = new URLSearchParams();

      if (municipio) params.set('municipio', municipio);
      if (giro) params.set('giro', giro);

      const query = params.toString();

      try {
        const respuesta = await api.get(`/proveedores${query ? `?${query}` : ''}`, {
          signal: controller.signal,
        });
        setProveedores(respuesta.data ?? []);
        setEstado('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setEstado('error');
      }
    }

    cargarProveedores();

    return () => controller.abort();
  }, [municipio, giro, intento]);

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams);

    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }

    setSearchParams(next, { replace: true });
  }

  function limpiarFiltros() {
    setSearchParams({}, { replace: true });
  }

  function reintentar() {
    setIntento((valor) => valor + 1);
  }

  const resumen = [municipio, giro].filter(Boolean).join(' · ');

  return (
    <div className="page">
      <div className="container">
        <header className="page__header">
          <p className="eyebrow">Directorio</p>
          <h1>Proveedores escolares</h1>
          <p className="muted">
            Filtra por municipio y giro comercial para encontrar el proveedor que tu escuela
            necesita.
          </p>
          <Link to="/proveedores/nuevo" className="btn btn--primary btn--small">
            Agregar proveedor
          </Link>
        </header>

        <section className="filters" aria-label="Filtros de búsqueda">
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
          <div className="loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <p>Buscando proveedores...</p>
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
                <strong>{proveedores.length}</strong>{' '}
                {proveedores.length === 1 ? 'proveedor encontrado' : 'proveedores encontrados'}
                {resumen ? ` · ${resumen}` : ''}
              </p>
            </div>

            {proveedores.length > 0 ? (
              <div className="grid grid--3 proveedores-grid">
                {proveedores.map((proveedor) => (
                  <ProveedorCard key={proveedor._id} proveedor={proveedor} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state__icon" aria-hidden="true">
                  🗂️
                </span>
                <h2>No se encontraron proveedores</h2>
                <p>
                  {hasFilters
                    ? 'Prueba con otro municipio o giro comercial, o limpia los filtros para ver todo el directorio.'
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
                  <Link to="/" className="btn btn--ghost btn--small">
                    Volver al inicio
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
