import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { Alert, Button, FormField } from '../components/ui/index.js';
import { EMAIL_REGEX, PASSWORD_MAX, PASSWORD_MIN } from '../constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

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

  usePageMeta({
    title: 'Crear cuenta',
    description: 'Crea una cuenta para publicar proveedores escolares de la Comarca Lagunera.',
  });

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
    } else if (password.length < PASSWORD_MIN) {
      errores.password = `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres`;
    } else if (password.length > PASSWORD_MAX) {
      errores.password = `La contraseña no puede exceder ${PASSWORD_MAX} caracteres`;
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
              <Alert tone="error">
                <p>{error}</p>
              </Alert>
            ) : null}

            <FormField label="Nombre completo" error={fieldErrors.nombre}>
              {(props) => (
                <input
                  {...props}
                  type="text"
                  autoComplete="name"
                  autoFocus
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  placeholder="Nombre y apellidos"
                />
              )}
            </FormField>

            <FormField label="Correo electrónico" error={fieldErrors.email}>
              {(props) => (
                <input
                  {...props}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="usuario@correo.com"
                />
              )}
            </FormField>

            <FormField
              label="Contraseña"
              error={fieldErrors.password}
              hint={`Mínimo ${PASSWORD_MIN} caracteres, con letra y número`}
            >
              {(props) => (
                <input
                  {...props}
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo 8 caracteres"
                />
              )}
            </FormField>

            <FormField label="Confirmar contraseña" error={fieldErrors.confirmarPassword}>
              {(props) => (
                <input
                  {...props}
                  type="password"
                  autoComplete="new-password"
                  value={confirmarPassword}
                  onChange={(event) => setConfirmarPassword(event.target.value)}
                  placeholder="Repite la contraseña"
                />
              )}
            </FormField>

            <Button type="submit" disabled={enviando}>
              {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <p className="auth-card__switch">
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
