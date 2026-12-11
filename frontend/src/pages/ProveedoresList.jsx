import { useSearchParams } from 'react-router-dom';
import { GIROS, MUNICIPIOS } from '../constants.js';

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

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams);

    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }

    setSearchParams(next, { replace: true });
  }

  const hasFilters = Boolean(giro || municipio);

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
        </header>

        <section className="filters" aria-label="Filtros de busqueda">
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
              onClick={() => setSearchParams({}, { replace: true })}
            >
              Limpiar filtros
            </button>
          ) : null}
        </section>

        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            🗂️
          </span>
          <h2>Listado en preparacion</h2>
          <p>
            Los filtros ya estan conectados a la URL. La consulta a la API y las tarjetas de
            proveedores se habilitan en la Fase 2 del proyecto.
          </p>
          {hasFilters ? (
            <p className="empty-state__summary">
              Filtros activos: {municipio || 'Todos los municipios'} · {giro || 'Todos los giros'}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
