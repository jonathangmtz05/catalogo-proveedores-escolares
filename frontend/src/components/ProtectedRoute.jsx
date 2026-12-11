import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';

/**
 * Protege rutas que requieren sesion. Con `adminOnly`, ademas exige rol admin.
 */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <div className="loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <p>Verificando sesion...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (adminOnly && user.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
}
