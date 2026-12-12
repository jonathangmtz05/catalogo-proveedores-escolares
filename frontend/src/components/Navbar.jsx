import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';

const navLinkClass = ({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link');

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand" aria-label="Catálogo de Proveedores Escolares">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <path
                d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M8 7h8M8 10.5h5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand__text">
            <strong>Proveedores Escolares</strong>
            <small>Comarca Lagunera</small>
          </span>
        </Link>

        <nav className="navbar__nav" aria-label="Navegación principal">
          <NavLink to="/" end className={navLinkClass}>
            Inicio
          </NavLink>
          <NavLink to="/proveedores" className={navLinkClass}>
            Proveedores
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/mis-proveedores" className={navLinkClass}>
                Mis proveedores
              </NavLink>
              <NavLink to="/proveedores/nuevo" className="btn btn--primary btn--small">
                Agregar
              </NavLink>
              <span className="navbar__user" title={user.email}>
                {user.nombre}
                {user.rol === 'admin' ? <span className="badge">admin</span> : null}
              </span>
              <button type="button" className="btn btn--ghost btn--small" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Ingresar
              </NavLink>
              <NavLink to="/registro" className="btn btn--primary btn--small">
                Crear cuenta
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
