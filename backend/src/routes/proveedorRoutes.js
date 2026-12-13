import { Router } from 'express';

import {
  actualizarProveedor,
  crearProveedor,
  eliminarProveedor,
  obtenerMisProveedores,
  obtenerProveedorPorId,
  obtenerProveedores,
} from '../controllers/proveedorController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import { validarBody, validarQuery } from '../middleware/validation.js';
import { filtrosSchema, proveedorSchema, proveedorUpdateSchema } from '../validation/schemas.js';

const router = Router();

router.get('/', validarQuery(filtrosSchema), obtenerProveedores);
router.get('/mios', protect, validarQuery(filtrosSchema), obtenerMisProveedores);
router.get('/:id', obtenerProveedorPorId);
router.post('/', protect, validarBody(proveedorSchema), crearProveedor);
router.put('/:id', protect, validarBody(proveedorUpdateSchema), actualizarProveedor);
router.delete('/:id', protect, adminOnly, eliminarProveedor);

export default router;
