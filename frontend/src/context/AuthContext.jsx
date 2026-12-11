import { useCallback, useEffect, useMemo, useState } from 'react';

import { api } from '../services/api.js';
import { AuthContext } from './authContext.js';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

function leerAlmacenado() {
  if (typeof localStorage === 'undefined') return { token: null, user: null };

  const token = localStorage.getItem(TOKEN_KEY);
  let user = null;

  try {
    const guardado = localStorage.getItem(USER_KEY);
    user = guardado ? JSON.parse(guardado) : null;
  } catch {
    user = null;
  }

  return { token: token || null, user };
}

function guardarSesion(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function limpiarSesion() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function AuthProvider({ children }) {
  const inicial = leerAlmacenado();
  const [token, setToken] = useState(inicial.token);
  const [user, setUser] = useState(inicial.user);
  const [cargando, setCargando] = useState(Boolean(inicial.token));

  const logout = useCallback(() => {
    limpiarSesion();
    setToken(null);
    setUser(null);
    setCargando(false);
  }, []);

  // Reconstruye y valida la sesion guardada al abrir la aplicacion.
  useEffect(() => {
    if (!inicial.token) {
      return undefined;
    }

    let activo = true;

    api
      .get('/auth/me')
      .then((respuesta) => {
        if (!activo) return;
        setUser(respuesta.data);
        localStorage.setItem(USER_KEY, JSON.stringify(respuesta.data));
      })
      .catch((error) => {
        if (!activo) return;
        // Solo cerramos la sesion si el servidor rechaza el token.
        if (error.status === 401) {
          limpiarSesion();
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
    // Solo se ejecuta al montar el proveedor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const iniciarSesion = useCallback(async (email, password) => {
    const respuesta = await api.post(
      '/auth/login',
      { email, password },
      { auth: false }
    );
    guardarSesion(respuesta.data.token, respuesta.data.user);
    setToken(respuesta.data.token);
    setUser(respuesta.data.user);
    return respuesta.data.user;
  }, []);

  const registrar = useCallback(async (nombre, email, password) => {
    const respuesta = await api.post(
      '/auth/register',
      { nombre, email, password },
      { auth: false }
    );
    guardarSesion(respuesta.data.token, respuesta.data.user);
    setToken(respuesta.data.token);
    setUser(respuesta.data.user);
    return respuesta.data.user;
  }, []);

  const valor = useMemo(
    () => ({
      token,
      user,
      cargando,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.rol === 'admin',
      iniciarSesion,
      registrar,
      logout,
    }),
    [token, user, cargando, iniciarSesion, registrar, logout]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
