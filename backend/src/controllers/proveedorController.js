import {
  actualizarProveedor as actualizarProveedorServicio,
  buscarProveedorDocumento,
  crearProveedor as crearProveedorServicio,
  eliminarProveedorPorId,
  listarProveedores,
  obtenerProveedorPorId as obtenerProveedorPorIdServicio,
  puedeModificar,
} from '../services/proveedoresService.js';

function errorHttp(statusCode, message, errors) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (errors) error.errors = errors;
  return error;
}

/**
 * GET /api/proveedores?municipio=&giro=&q=&sort=&page=&limit=
 */
export async function obtenerProveedores(req, res) {
  const resultado = await listarProveedores(req.consulta, {});
  res.json({ success: true, ...resultado });
}

/**
 * GET /api/proveedores/mios  (requiere sesión)
 */
export async function obtenerMisProveedores(req, res) {
  const resultado = await listarProveedores(req.consulta, { creadoPor: req.user._id });
  res.json({ success: true, ...resultado });
}

/**
 * GET /api/proveedores/:id
 */
export async function obtenerProveedorPorId(req, res) {
  const proveedor = await obtenerProveedorPorIdServicio(req.params.id);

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
  const proveedor = await crearProveedorServicio(req.body, req.user._id);
  res.status(201).json({ success: true, data: proveedor });
}

/**
 * PUT /api/proveedores/:id
 */
export async function actualizarProveedor(req, res) {
  const proveedor = await buscarProveedorDocumento(req.params.id);

  if (!proveedor) {
    return res.status(404).json({
      success: false,
      message: 'Proveedor no encontrado',
    });
  }

  if (!puedeModificar(req.user, proveedor)) {
    throw errorHttp(403, 'Solo el autor del proveedor o un administrador puede editarlo');
  }

  const actualizado = await actualizarProveedorServicio(proveedor, req.body, req.user._id);
  res.json({ success: true, data: actualizado });
}

/**
 * DELETE /api/proveedores/:id
 */
export async function eliminarProveedor(req, res) {
  const proveedor = await eliminarProveedorPorId(req.params.id);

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
