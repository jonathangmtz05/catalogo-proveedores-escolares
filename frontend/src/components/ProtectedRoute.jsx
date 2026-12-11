import { Navigate, Outlet, useLocation } from 'react-router-dom';

/**
 * Proteccion visual de rutas. En la Fase 3 se complementara con un
 * AuthContext que valide la sesion y el rol del usuario.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children ?? <Outlet />;
}
