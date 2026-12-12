import { useEffect, useState } from 'react';

import { api } from '../services/api.js';

const ESTADOS = {
  loading: { tone: 'loading', label: 'Verificando API...' },
  ok: { tone: 'ok', label: 'API y MongoDB conectados' },
  degraded: { tone: 'warn', label: 'API activa, MongoDB sin conexión' },
  offline: { tone: 'error', label: 'API fuera de línea' },
};

export default function Footer() {
  const [estado, setEstado] = useState(ESTADOS.loading);

  useEffect(() => {
    let activo = true;

    api
      .health()
      .then(() => {
        if (activo) setEstado(ESTADOS.ok);
      })
      .catch((error) => {
        if (!activo) return;
        setEstado(error.status === 503 ? ESTADOS.degraded : ESTADOS.offline);
      });

    return () => {
      activo = false;
    };
  }, []);

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          <strong>Catálogo de Proveedores Escolares</strong> · Proyecto 18 · Desarrollo Web
          Fullstack I
        </p>
        <p className={`status status--${estado.tone}`} role="status">
          <span className="status__dot" aria-hidden="true" />
          {estado.label}
        </p>
      </div>
    </footer>
  );
}
