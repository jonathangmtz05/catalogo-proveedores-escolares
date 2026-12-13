import { Router } from 'express';

import { cambiarPassword, login, me, register } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validarBody } from '../middleware/validation.js';
import { cambiarPasswordSchema, loginSchema, registerSchema } from '../validation/schemas.js';

const router = Router();

router.post('/register', validarBody(registerSchema), register);
router.post('/login', validarBody(loginSchema), login);
router.get('/me', protect, me);
router.put('/password', protect, validarBody(cambiarPasswordSchema), cambiarPassword);

export default router;
