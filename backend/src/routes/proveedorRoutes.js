import { Router } from 'express';

import {
  actualizarProveedor,
  crearProveedor,
  eliminarProveedor,
  obtenerProveedorPorId,
  obtenerProveedores,
} from '../controllers/proveedorController.js';

const router = Router();

router.get('/', obtenerProveedores);
router.get('/:id', obtenerProveedorPorId);
router.post('/', crearProveedor);
router.put('/:id', actualizarProveedor);
router.delete('/:id', eliminarProveedor);

export default router;
