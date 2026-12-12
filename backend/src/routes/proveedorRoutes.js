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

const router = Router();

router.get('/', obtenerProveedores);
router.get('/mios', protect, obtenerMisProveedores);
router.get('/:id', obtenerProveedorPorId);
router.post('/', protect, crearProveedor);
router.put('/:id', protect, actualizarProveedor);
router.delete('/:id', protect, adminOnly, eliminarProveedor);

export default router;
