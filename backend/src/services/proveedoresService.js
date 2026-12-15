/**
 * Capa de servicio de proveedores: concentra consultas y reglas de negocio.
 * Los controladores solo traducen HTTP <-> servicio.
 */
import Proveedor from '../models/Proveedor.js';

const CAMPOS_BUSQUEDA = ['nombreEmpresa', 'nombreContacto', 'descripcion'];

const ORDENES = {
  nombre: { nombreEmpresa: 1 },
  '-nombre': { nombreEmpresa: -1 },
  recientes: { createdAt: -1 },
  antiguos: { createdAt: 1 },
};

export const CAMPOS_EDITABLES = [
  'nombreEmpresa',
  'giro',
  'municipio',
  'nombreContacto',
  'telefono',
  'emailContacto',
  'direccion',
  'descripcion',
];

const PROYECCION_LISTADO =
  'nombreEmpresa giro municipio telefono emailContacto descripcion createdAt';

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function construirFiltro({ municipio, giro, q, creadoPor }) {
  const filtro = {};

  if (creadoPor) filtro.creadoPor = creadoPor;
  if (municipio) filtro.municipio = municipio;
  if (giro) filtro.giro = giro;

  if (q) {
    const regex = new RegExp(escaparRegex(q), 'i');
    filtro.$or = CAMPOS_BUSQUEDA.map((campo) => ({ [campo]: regex }));
  }

  return filtro;
}

export async function listarProveedores(consulta, { creadoPor } = {}) {
  const { municipio, giro, q, sort = 'nombre', page, limit } = consulta;
  const filtro = construirFiltro({ municipio, giro, q, creadoPor });
  const orden = ORDENES[sort] ?? ORDENES.nombre;
  const salto = (page - 1) * limit;

  const [total, proveedores] = await Promise.all([
    Proveedor.countDocuments(filtro),
    Proveedor.find(filtro)
      .select(PROYECCION_LISTADO)
      .sort(orden)
      .collation({ locale: 'es' })
      .skip(salto)
      .limit(limit)
      .lean(),
  ]);

  return {
    count: proveedores.length,
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
    data: proveedores,
  };
}

export async function obtenerProveedorPorId(id) {
  return Proveedor.findById(id).lean();
}

export function datosPermitidos(body = {}) {
  const datos = {};

  for (const campo of CAMPOS_EDITABLES) {
    if (body[campo] !== undefined) datos[campo] = body[campo];
  }

  return datos;
}

export function puedeModificar(usuario, proveedor) {
  if (usuario.rol === 'admin') return true;
  return Boolean(proveedor.creadoPor) && String(proveedor.creadoPor) === String(usuario._id);
}

export async function crearProveedor(datos, usuarioId) {
  const proveedor = await Proveedor.create({
    ...datosPermitidos(datos),
    creadoPor: usuarioId,
    actualizadoPor: usuarioId,
  });

  return proveedor.toObject();
}

export async function actualizarProveedor(proveedor, datos, usuarioId) {
  proveedor.set(datosPermitidos(datos));
  proveedor.actualizadoPor = usuarioId;
  await proveedor.save();
  return proveedor.toObject();
}

export async function eliminarProveedorPorId(id) {
  return Proveedor.findByIdAndDelete(id).lean();
}

export async function buscarProveedorDocumento(id) {
  return Proveedor.findById(id);
}
