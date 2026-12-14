import { Link } from 'react-router-dom';

import { ButtonLink } from '../components/ui/index.js';
import { GIRO_DESCRIPTIONS, GIRO_ICONS, GIROS, MUNICIPIOS } from '../constants.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function Home() {
  usePageMeta({
    title: 'Directorio escolar de la Comarca Lagunera',
    description:
      'Encuentra y contacta proveedores escolares de papelería, uniformes, mobiliario, tecnología, cafetería y mantenimiento en Torreón, Gómez Palacio, Lerdo y Matamoros.',
  });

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
              tecnología y servicios para tu escuela en Torreón, Gómez Palacio, Lerdo y Matamoros.
            </p>

            <div className="hero__actions">
              <ButtonLink to="/proveedores">Explorar proveedores</ButtonLink>
              <ButtonLink to="/registro" variant="ghost">
                Crear una cuenta
              </ButtonLink>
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

          <aside className="hero__panel" aria-label="Cómo funciona el catálogo">
            <h2>¿Cómo funciona?</h2>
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
                  <p>Consulta teléfono, correo, dirección y descripción.</p>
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
              proveedor adecuado, sin importar dónde esté.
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
              <h2>Publica tu proveeduría en el catálogo</h2>
              <p>
                Crea una cuenta y registra tu empresa para que las escuelas de la región puedan
                encontrarte y contactarte.
              </p>
            </div>
            <ButtonLink to="/registro" variant="accent">
              Registrarme
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
