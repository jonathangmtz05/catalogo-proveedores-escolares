import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env.js';
import { healthCheck } from './controllers/healthController.js';
import authRoutes from './routes/authRoutes.js';
import proveedorRoutes from './routes/proveedorRoutes.js';
import { apiLimiter, authLimiter } from './middleware/rateLimiters.js';
import { rechazarClavesPeligrosas } from './middleware/validation.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Helmet agrega CSP, X-Content-Type-Options, X-Frame-Options y compañía.
// La CSP por defecto (`default-src 'self'`) es razonable porque la API solo
// responde JSON; la SPA se sirve desde Vite o Nginx.
app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin(origin, callback) {
      // Peticiones sin Origin (Postman, curl, health checks) siempre se permiten.
      if (!origin || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(rechazarClavesPeligrosas);
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

app.get('/api/health', healthCheck);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/proveedores', proveedorRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
