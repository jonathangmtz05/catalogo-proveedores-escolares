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

/**
 * GET /api/proveedores?municipio=&giro=&q=
 */
export async function obtenerProveedores(req, res) {
  const { municipio, giro, q } = req.query;
  const filtro = {};

  if (municipio) {
    if (typeof municipio !== 'string' || !MUNICIPIOS.includes(municipio)) {
      throw errorHttp(400, `Municipio invalido. Valores permitidos: ${MUNICIPIOS.join(', ')}`);
    }
    filtro.municipio = municipio;
  }

  if (giro) {
    if (typeof giro !== 'string' || !GIROS.includes(giro)) {
      throw errorHttp(400, `Giro invalido. Valores permitidos: ${GIROS.join(', ')}`);
    }
    filtro.giro = giro;
  }

  if (q !== undefined) {
    if (typeof q !== 'string') {
      throw errorHttp(400, 'El parametro q debe ser un texto');
    }

    const texto = q.trim();

    if (texto.length > MAX_LONGITUD_BUSQUEDA) {
      throw errorHttp(400, `La busqueda no puede exceder ${MAX_LONGITUD_BUSQUEDA} caracteres`);
    }

    if (texto) {
      const regex = new RegExp(escaparRegex(texto), 'i');
      filtro.$or = CAMPOS_BUSQUEDA.map((campo) => ({ [campo]: regex }));
    }
  }

  const proveedores = await Proveedor.find(filtro).sort({ nombreEmpresa: 1 });

  res.json({
    success: true,
    count: proveedores.length,
    data: proveedores,
  });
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
  const proveedor = await Proveedor.create(req.body);

  res.status(201).json({ success: true, data: proveedor });
}

/**
 * PUT /api/proveedores/:id
 */
export async function actualizarProveedor(req, res) {
  const proveedor = await Proveedor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!proveedor) {
    return res.status(404).json({
      success: false,
      message: 'Proveedor no encontrado',
    });
  }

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
