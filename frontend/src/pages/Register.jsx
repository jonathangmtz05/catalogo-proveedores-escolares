import { Link } from 'react-router-dom';

export default function Register() {
  return (
    <div className="page">
      <div className="container container--auth">
        <section className="card auth-card">
          <p className="eyebrow">Nueva cuenta</p>
          <h1>Registro de usuario</h1>
          <p className="muted">
            El registro con contrasena encriptada con bcrypt se habilita en la Fase 3.
          </p>

          <div className="auth-card__preview" aria-hidden="true">
            <label className="field">
              <span>Nombre completo</span>
              <input type="text" placeholder="Nombre y apellidos" disabled />
            </label>
            <label className="field">
              <span>Correo electronico</span>
              <input type="email" placeholder="usuario@correo.com" disabled />
            </label>
            <label className="field">
              <span>Contrasena</span>
              <input type="password" placeholder="Minimo 8 caracteres" disabled />
            </label>
            <button type="button" className="btn btn--primary" disabled>
              Crear cuenta
            </button>
          </div>

          <p className="auth-card__switch">
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesion</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
