import crypto from 'node:crypto';

import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { env } from './config/env.js';
import { healthCheck } from './controllers/healthController.js';
import authRoutes from './routes/authRoutes.js';
import proveedorRoutes from './routes/proveedorRoutes.js';
import { apiLimiter, authLimiter } from './middleware/rateLimiters.js';
import { rechazarClavesPeligrosas } from './middleware/validation.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { montarDocs } from './docs/swagger.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  })
);

app.use(
  pinoHttp({
    level: env.nodeEnv === 'test' ? 'silent' : env.nodeEnv === 'production' ? 'info' : 'debug',
    genReqId(req, res) {
      const existente = req.headers['x-request-id'];
      const id =
        typeof existente === 'string' && existente.trim() ? existente : crypto.randomUUID();
      res.setHeader('x-request-id', id);
      return id;
    },
    customProps(req) {
      return { requestId: req.id };
    },
    redact: {
      paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
      remove: true,
    },
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(rechazarClavesPeligrosas);

app.get('/api/health', healthCheck);
montarDocs(app);

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/proveedores', proveedorRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
