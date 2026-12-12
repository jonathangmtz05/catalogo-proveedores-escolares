import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const { iniciarSesion, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  function validar() {
    const errores = {};

    if (!email.trim()) {
      errores.email = 'El correo es obligatorio';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errores.email = 'Escribe un correo válido';
    }

    if (!password) {
      errores.password = 'La contraseña es obligatoria';
    }

    return errores;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const errores = validar();
    setFieldErrors(errores);

    if (Object.keys(errores).length > 0) return;

    setEnviando(true);

    try {
      await iniciarSesion(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      if (Array.isArray(err.details)) {
        setFieldErrors(
          Object.fromEntries(err.details.map((detalle) => [detalle.field, detalle.message]))
        );
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="page">
      <div className="container container--auth">
        <section className="card auth-card">
          <p className="eyebrow">Acceso</p>
          <h1>Iniciar sesión</h1>
          <p className="muted">
            Entra para dar de alta proveedores del catálogo de la Comarca Lagunera.
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="alert alert--error" role="alert">
                <p>{error}</p>
              </div>
            ) : null}

            <label className="field">
              <span>Correo electrónico</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="usuario@correo.com"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email ? (
                <small className="field__error">{fieldErrors.email}</small>
              ) : null}
            </label>

            <label className="field">
              <span>Contraseña</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                aria-invalid={Boolean(fieldErrors.password)}
              />
              {fieldErrors.password ? (
                <small className="field__error">{fieldErrors.password}</small>
              ) : null}
            </label>

            <button type="submit" className="btn btn--primary" disabled={enviando}>
              {enviando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="auth-card__switch">
            ¿Aún no tienes cuenta? <Link to="/registro">Crear cuenta</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
