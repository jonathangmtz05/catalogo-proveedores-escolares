import Proveedor from '../models/Proveedor.js';

const CAMPOS_BUSQUEDA = ['nombreEmpresa', 'nombreContacto', 'descripcion'];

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

function puedeModificar(usuario, proveedor) {
  if (usuario.rol === 'admin') return true;
  return Boolean(proveedor.creadoPor) && String(proveedor.creadoPor) === String(usuario._id);
}

/**
 * Ejecuta el listado con los valores ya validados por `filtrosSchema`.
 */
async function listar(res, consulta, filtroBase) {
  const { municipio, giro, q, sort = 'nombre', page, limit } = consulta;
  const filtro = { ...filtroBase };

  if (municipio) filtro.municipio = municipio;
  if (giro) filtro.giro = giro;

  if (q) {
    const regex = new RegExp(escaparRegex(q), 'i');
    filtro.$or = CAMPOS_BUSQUEDA.map((campo) => ({ [campo]: regex }));
  }

  const orden = ORDENES[sort];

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
  await listar(res, req.consulta, {});
}

/**
 * GET /api/proveedores/mios  (requiere sesión)
 * Mismos filtros y paginación, limitado a los proveedores del usuario.
 */
export async function obtenerMisProveedores(req, res) {
  await listar(res, req.consulta, { creadoPor: req.user._id });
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
