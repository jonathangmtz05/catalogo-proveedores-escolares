import swaggerUi from 'swagger-ui-express';

import { env } from '../config/env.js';
import { spec } from './openapi.js';

export function montarDocs(app) {
  if (env.nodeEnv === 'production' && process.env.EXPOSE_DOCS !== 'true') {
    return;
  }

  app.get('/api/docs.json', (_req, res) => {
    res.json(spec);
  });

  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(spec, {
      customSiteTitle: 'API Catálogo de Proveedores Escolares',
    })
  );
}
