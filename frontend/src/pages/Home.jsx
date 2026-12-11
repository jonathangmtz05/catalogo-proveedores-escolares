import { Link } from 'react-router-dom';
import { GIRO_DESCRIPTIONS, GIRO_ICONS, GIROS, MUNICIPIOS } from '../constants.js';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <p className="eyebrow">Proyecto 18 · MERN + OCI</p>
            <h1>
              El directorio escolar de la <span>Comarca Lagunera</span>
            </h1>
            <p className="hero__lead">
              Encuentra, compara y contacta proveedores de papelería, uniformes, mobiliario,
              tecnología y servicios para tu escuela en Torreón, Gómez Palacio, Lerdo y
              Matamoros.
            </p>

            <div className="hero__actions">
              <Link to="/proveedores" className="btn btn--primary">
                Explorar proveedores
              </Link>
              <Link to="/registro" className="btn btn--ghost">
                Crear una cuenta
              </Link>
            </div>

            <dl className="hero__stats">
              <div>
                <dt>6</dt>
                <dd>Giros comerciales</dd>
              </div>
              <div>
                <dt>4</dt>
                <dd>Municipios</dd>
              </div>
              <div>
                <dt>100%</dt>
                <dd>Contacto directo</dd>
              </div>
            </dl>
          </div>

          <aside className="hero__panel" aria-label="Como funciona el catalogo">
            <h2>¿Como funciona?</h2>
            <ol className="steps">
              <li>
                <span>1</span>
                <div>
                  <strong>Filtra por giro y municipio</strong>
                  <p>Localiza opciones cercanas a tu escuela en segundos.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Revisa la ficha del proveedor</strong>
                  <p>Consulta telefono, correo, direccion y descripcion.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Contacta directamente</strong>
                  <p>Sin intermediarios: cotiza y compara con facilidad.</p>
                </div>
              </li>
            </ol>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow">Directorio</p>
              <h2>Busca por giro comercial</h2>
            </div>
            <Link to="/proveedores" className="link-arrow">
              Ver todos <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid--3">
            {GIROS.map((giro) => (
              <Link
                key={giro}
                to={`/proveedores?giro=${encodeURIComponent(giro)}`}
                className="giro-card"
              >
                <span className="giro-card__icon" aria-hidden="true">
                  {GIRO_ICONS[giro]}
                </span>
                <strong>{giro}</strong>
                <p>{GIRO_DESCRIPTIONS[giro]}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container municipios">
          <div>
            <p className="eyebrow">Cobertura regional</p>
            <h2>Proveedores de toda la Laguna</h2>
            <p className="muted">
              Reunimos opciones de los cuatro municipios para que cada escuela encuentre al
              proveedor adecuado, sin importar donde este.
            </p>
          </div>
          <ul className="chips">
            {MUNICIPIOS.map((municipio) => (
              <li key={municipio}>
                <Link to={`/proveedores?municipio=${encodeURIComponent(municipio)}`}>
                  📍 {municipio}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-panel">
            <div>
              <p className="eyebrow eyebrow--light">¿Tienes un negocio escolar?</p>
              <h2>Publica tu proveeduria en el catalogo</h2>
              <p>
                Crea una cuenta y registra tu empresa para que las escuelas de la region puedan
                encontrarte y contactarte.
              </p>
            </div>
            <Link to="/registro" className="btn btn--accent">
              Registrarme
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
