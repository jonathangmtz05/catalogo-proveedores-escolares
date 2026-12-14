import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import Home from './pages/Home.jsx';
import ProveedoresList from './pages/ProveedoresList.jsx';
import ProveedorDetail from './pages/ProveedorDetail.jsx';
import ProveedorForm from './pages/ProveedorForm.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <a className="skip-link" href="#contenido">
            Saltar al contenido
          </a>
          <div className="app-shell">
            <Navbar />
            <main id="contenido" className="app-main" tabIndex={-1}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/proveedores" element={<ProveedoresList />} />
                <Route
                  path="/proveedores/nuevo"
                  element={
                    <ProtectedRoute>
                      <ProveedorForm />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/proveedores/:id/editar"
                  element={
                    <ProtectedRoute>
                      <ProveedorForm />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mis-proveedores"
                  element={
                    <ProtectedRoute>
                      <ProveedoresList soloMios />
                    </ProtectedRoute>
                  }
                />
                <Route path="/proveedores/:id" element={<ProveedorDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Register />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
