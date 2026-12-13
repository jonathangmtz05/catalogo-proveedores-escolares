function errorHttp(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Valida `req.body` con un esquema Zod y reemplaza el body por los datos
 * normalizados. Los campos desconocidos se descartan (evita asignación masiva).
 */
export function validarBody(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.body ?? {});

    if (!resultado.success) {
      return next(resultado.error);
    }

    req.body = resultado.data;
    next();
  };
}

/**
 * Valida el query string con un esquema Zod. Express 5 expone `req.query` como
 * solo lectura, así que el resultado se guarda en `req.consulta`.
 */
export function validarQuery(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.query);

    if (!resultado.success) {
      return next(resultado.error);
    }

    req.consulta = resultado.data;
    next();
  };
}

const CLAVES_PROHIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);

function esClavePeligrosa(clave) {
  return clave.startsWith('$') || clave.includes('.') || CLAVES_PROHIBIDAS.has(clave);
}

/**
 * Rechaza claves de operadores de MongoDB (`$gt`, `$where`) y claves con punto
 * (`a.b`) en el body. Sin esto, un cliente podría intentar inyectar operadores
 * en consultas construidas con datos del usuario.
 */
export function rechazarClavesPeligrosas(req, res, next) {
  if (!req.body || typeof req.body !== 'object') {
    return next();
  }

  const pila = [{ valor: req.body, ruta: 'body' }];

  while (pila.length > 0) {
    const { valor, ruta } = pila.pop();

    for (const [clave, hijo] of Object.entries(valor)) {
      if (esClavePeligrosa(clave)) {
        return next(errorHttp(400, `La clave "${clave}" no está permitida en ${ruta}`));
      }

      if (hijo && typeof hijo === 'object') {
        pila.push({ valor: hijo, ruta: `${ruta}.${clave}` });
      }
    }
  }

  next();
}
