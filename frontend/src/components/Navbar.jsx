import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { Badge, Button } from './ui/index.js';

const navLinkClass = ({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link');

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [menuAbierto, setMenuAbierto] = useState(false);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!menuAbierto) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuAbierto(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuAbierto]);

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  function handleLogout() {
    cerrarMenu();
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand">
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

        <button
          ref={toggleRef}
          type="button"
          className="navbar__toggle"
          aria-expanded={menuAbierto}
          aria-controls="menu-principal"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          <span aria-hidden="true">{menuAbierto ? '✕' : '☰'}</span>
        </button>

        <nav
          id="menu-principal"
          className={`navbar__nav${menuAbierto ? ' navbar__nav--open' : ''}`}
          aria-label="Navegación principal"
        >
          <NavLink to="/" end className={navLinkClass} onClick={cerrarMenu}>
            Inicio
          </NavLink>
          <NavLink to="/proveedores" className={navLinkClass} onClick={cerrarMenu}>
            Proveedores
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/mis-proveedores" className={navLinkClass} onClick={cerrarMenu}>
                Mis proveedores
              </NavLink>
              <NavLink
                to="/proveedores/nuevo"
                className="btn btn--primary btn--small"
                onClick={cerrarMenu}
              >
                Agregar
              </NavLink>
              <span className="navbar__user" title={user.email}>
                {user.nombre}
                {user.rol === 'admin' ? <Badge>admin</Badge> : null}
              </span>
              <Button variant="ghost" size="small" onClick={handleLogout}>
                Salir
              </Button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass} onClick={cerrarMenu}>
                Ingresar
              </NavLink>
              <NavLink to="/registro" className="btn btn--primary btn--small" onClick={cerrarMenu}>
                Crear cuenta
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
