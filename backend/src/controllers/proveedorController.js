import Proveedor, { GIROS, MUNICIPIOS } from '../models/Proveedor.js';

const CAMPOS_BUSQUEDA = ['nombreEmpresa', 'nombreContacto', 'descripcion'];
const MAX_LONGITUD_BUSQUEDA = 80;

function errorHttp(statusCode, message, errors) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (errors) error.errors = errors;
  return error;
}

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const CAMPOS_EDITABLES = [
  'nombreEmpresa',
  'giro',
  'municipio',
  'nombreContacto',
  'telefono',
  'emailContacto',
  'direccion',
  'descripcion',
];

const ORDENES = {
  nombre: { nombreEmpresa: 1 },
  '-nombre': { nombreEmpresa: -1 },
  recientes: { createdAt: -1 },
  antiguos: { createdAt: 1 },
};

const LIMITE_POR_DEFECTO = 12;
const LIMITE_MAXIMO = 50;

/**
 * Copia solo los campos permitidos del body. Evita que el cliente fije
 * `creadoPor`, `_id` u otros campos internos (mass assignment).
 */
function datosPermitidos(body = {}) {
  const datos = {};
  for (const campo of CAMPOS_EDITABLES) {
    if (body[campo] !== undefined) datos[campo] = body[campo];
  }
  return datos;
}

function enteroPositivo(valor, porDefecto, nombre, maximo = Infinity) {
  if (valor === undefined) return porDefecto;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 1 || numero > maximo) {
    throw errorHttp(
      400,
      `El parámetro ${nombre} debe ser un entero entre 1 y ${maximo === Infinity ? 'N' : maximo}`
    );
  }
  return numero;
}

function puedeModificar(usuario, proveedor) {
  if (usuario.rol === 'admin') return true;
  return Boolean(proveedor.creadoPor) && String(proveedor.creadoPor) === String(usuario._id);
}

/**
 * Construye filtro, paginación y orden a partir del query string.
 */
function construirConsulta(query, filtroBase = {}) {
  const { municipio, giro, q, sort } = query;
  const filtro = { ...filtroBase };

  if (municipio) {
    if (typeof municipio !== 'string' || !MUNICIPIOS.includes(municipio)) {
      throw errorHttp(400, `Municipio inválido. Valores permitidos: ${MUNICIPIOS.join(', ')}`);
    }
    filtro.municipio = municipio;
  }

  if (giro) {
    if (typeof giro !== 'string' || !GIROS.includes(giro)) {
      throw errorHttp(400, `Giro inválido. Valores permitidos: ${GIROS.join(', ')}`);
    }
    filtro.giro = giro;
  }

  if (q !== undefined) {
    if (typeof q !== 'string') {
      throw errorHttp(400, 'El parámetro q debe ser un texto');
    }

    const texto = q.trim();

    if (texto.length > MAX_LONGITUD_BUSQUEDA) {
      throw errorHttp(400, `La búsqueda no puede exceder ${MAX_LONGITUD_BUSQUEDA} caracteres`);
    }

    if (texto) {
      const regex = new RegExp(escaparRegex(texto), 'i');
      filtro.$or = CAMPOS_BUSQUEDA.map((campo) => ({ [campo]: regex }));
    }
  }

  let orden = ORDENES.nombre;
  if (sort !== undefined) {
    if (typeof sort !== 'string' || !ORDENES[sort]) {
      throw errorHttp(
        400,
        `Orden inválido. Valores permitidos: ${Object.keys(ORDENES).join(', ')}`
      );
    }
    orden = ORDENES[sort];
  }

  const page = enteroPositivo(query.page, 1, 'page');
  const limit = enteroPositivo(query.limit, LIMITE_POR_DEFECTO, 'limit', LIMITE_MAXIMO);

  return { filtro, orden, page, limit };
}

async function listar(res, query, filtroBase) {
  const { filtro, orden, page, limit } = construirConsulta(query, filtroBase);

  const [total, proveedores] = await Promise.all([
    Proveedor.countDocuments(filtro),
    Proveedor.find(filtro)
      .sort(orden)
      .collation({ locale: 'es' })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.json({
    success: true,
    count: proveedores.length,
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
    data: proveedores,
  });
}

/**
 * GET /api/proveedores?municipio=&giro=&q=&sort=&page=&limit=
 */
export async function obtenerProveedores(req, res) {
  await listar(res, req.query, {});
}

/**
 * GET /api/proveedores/mios  (requiere sesión)
 * Mismos filtros y paginación, limitado a los proveedores del usuario.
 */
export async function obtenerMisProveedores(req, res) {
  await listar(res, req.query, { creadoPor: req.user._id });
}

/**
 * GET /api/proveedores/:id
 */
export async function obtenerProveedorPorId(req, res) {
  const proveedor = await Proveedor.findById(req.params.id);

  if (!proveedor) {
    return res.status(404).json({
      success: false,
      message: 'Proveedor no encontrado',
    });
  }

  res.json({ success: true, data: proveedor });
}

/**
 * POST /api/proveedores
 */
export async function crearProveedor(req, res) {
  const proveedor = await Proveedor.create({
    ...datosPermitidos(req.body),
    creadoPor: req.user._id,
    actualizadoPor: req.user._id,
  });

  res.status(201).json({ success: true, data: proveedor });
}

/**
 * PUT /api/proveedores/:id
 */
export async function actualizarProveedor(req, res) {
  const proveedor = await Proveedor.findById(req.params.id);

  if (!proveedor) {
    return res.status(404).json({
      success: false,
      message: 'Proveedor no encontrado',
    });
  }

  if (!puedeModificar(req.user, proveedor)) {
    throw errorHttp(403, 'Solo el autor del proveedor o un administrador puede editarlo');
  }

  proveedor.set(datosPermitidos(req.body));
  proveedor.actualizadoPor = req.user._id;
  await proveedor.save();

  res.json({ success: true, data: proveedor });
}

/**
 * DELETE /api/proveedores/:id
 */
export async function eliminarProveedor(req, res) {
  const proveedor = await Proveedor.findByIdAndDelete(req.params.id);

  if (!proveedor) {
    return res.status(404).json({
      success: false,
      message: 'Proveedor no encontrado',
    });
  }

  res.json({
    success: true,
    message: 'Proveedor eliminado',
    data: { _id: proveedor._id },
  });
}
