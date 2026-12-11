import { Link } from 'react-router-dom';

export default function ProveedorForm() {
  return (
    <div className="page">
      <div className="container container--narrow">
        <Link to="/proveedores" className="back-link">
          ← Volver al listado
        </Link>

        <section className="card detail-card">
          <p className="eyebrow">Alta de proveedor</p>
          <h1>Formulario en preparacion</h1>
          <p className="muted">
            En la Fase 3 se habilitara el formulario controlado con validaciones de telefono,
            correo y campos obligatorios, protegido con JWT.
          </p>
          <ul className="check-list">
            <li>Nombre de la empresa y giro comercial</li>
            <li>Municipio y direccion dentro de la Comarca Lagunera</li>
            <li>Persona de contacto, telefono de 10 digitos y correo</li>
            <li>Descripcion de productos, facturacion y tiempos de entrega</li>
          </ul>
          <Link to="/" className="btn btn--ghost btn--small">
            Volver al inicio
          </Link>
        </section>
      </div>
    </div>
  );
}
