import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ToastContext } from './toastsContext.js';

const ICONS = {
  success: '✅',
  error: '⚠️',
  info: 'ℹ️',
};

let siguienteId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((previos) => previos.filter((toast) => toast.id !== id));

    const timer = timers.current.get(id);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (message, { tipo = 'info', duracion = 4500 } = {}) => {
      const id = (siguienteId += 1);

      setToasts((previos) => [...previos, { id, message, tipo }]);

      if (duracion > 0) {
        const timer = setTimeout(() => removeToast(id), duracion);
        timers.current.set(id, timer);
      }

      return id;
    },
    [removeToast]
  );

  // Limpia los temporizadores pendientes al desmontar el proveedor.
  useEffect(() => {
    const pendientes = timers.current;

    return () => {
      pendientes.forEach((timer) => clearTimeout(timer));
      pendientes.clear();
    };
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      addToast,
      removeToast,
      success: (message, options) => addToast(message, { ...options, tipo: 'success' }),
      error: (message, options) => addToast(message, { ...options, tipo: 'error' }),
      info: (message, options) => addToast(message, { ...options, tipo: 'info' }),
    }),
    [toasts, addToast, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast--${toast.tipo}`} role="status">
            <span className="toast__icon" aria-hidden="true">
              {ICONS[toast.tipo] ?? ICONS.info}
            </span>
            <p>{toast.message}</p>
            <button
              type="button"
              className="toast__close"
              onClick={() => removeToast(toast.id)}
              aria-label="Cerrar notificación"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
