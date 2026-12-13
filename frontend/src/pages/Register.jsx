import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Register() {
  const { registrar, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function validar() {
    const errores = {};

    if (!nombre.trim()) {
      errores.nombre = 'El nombre es obligatorio';
    } else if (nombre.trim().length < 3) {
      errores.nombre = 'El nombre debe tener al menos 3 caracteres';
    }

    if (!email.trim()) {
      errores.email = 'El correo es obligatorio';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errores.email = 'Escribe un correo válido';
    }

    if (!password) {
      errores.password = 'La contraseña es obligatoria';
    } else if (password.length < 8) {
      errores.password = 'La contraseña debe tener al menos 8 caracteres';
    } else if (password.length > 72) {
      errores.password = 'La contraseña no puede exceder 72 caracteres';
    } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errores.password = 'La contraseña debe incluir al menos una letra y un número';
    }

    if (!confirmarPassword) {
      errores.confirmarPassword = 'Confirma la contraseña';
    } else if (confirmarPassword !== password) {
      errores.confirmarPassword = 'Las contraseñas no coinciden';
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
      await registrar(nombre.trim(), email.trim(), password);
      navigate('/', { replace: true });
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
          <p className="eyebrow">Nueva cuenta</p>
          <h1>Registro de usuario</h1>
          <p className="muted">Crea tu cuenta para publicar proveedores escolares de la región.</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="alert alert--error" role="alert">
                <p>{error}</p>
              </div>
            ) : null}

            <label className="field">
              <span>Nombre completo</span>
              <input
                type="text"
                autoComplete="name"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                placeholder="Nombre y apellidos"
                aria-invalid={Boolean(fieldErrors.nombre)}
              />
              {fieldErrors.nombre ? (
                <small className="field__error">{fieldErrors.nombre}</small>
              ) : null}
            </label>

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
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres, con letra y número"
                aria-invalid={Boolean(fieldErrors.password)}
              />
              {fieldErrors.password ? (
                <small className="field__error">{fieldErrors.password}</small>
              ) : null}
            </label>

            <label className="field">
              <span>Confirmar contraseña</span>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmarPassword}
                onChange={(event) => setConfirmarPassword(event.target.value)}
                placeholder="Repite la contraseña"
                aria-invalid={Boolean(fieldErrors.confirmarPassword)}
              />
              {fieldErrors.confirmarPassword ? (
                <small className="field__error">{fieldErrors.confirmarPassword}</small>
              ) : null}
            </label>

            <button type="submit" className="btn btn--primary" disabled={enviando}>
              {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="auth-card__switch">
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
