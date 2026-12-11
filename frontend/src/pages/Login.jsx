import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <div className="page">
      <div className="container container--auth">
        <section className="card auth-card">
          <p className="eyebrow">Acceso</p>
          <h1>Iniciar sesion</h1>
          <p className="muted">
            La autenticacion con JWT y el manejo de roles se habilitan en la Fase 3.
          </p>

          <div className="auth-card__preview" aria-hidden="true">
            <label className="field">
              <span>Correo electronico</span>
              <input type="email" placeholder="usuario@correo.com" disabled />
            </label>
            <label className="field">
              <span>Contrasena</span>
              <input type="password" placeholder="••••••••" disabled />
            </label>
            <button type="button" className="btn btn--primary" disabled>
              Entrar
            </button>
          </div>

          <p className="auth-card__switch">
            ¿Aun no tienes cuenta? <Link to="/registro">Crear cuenta</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
