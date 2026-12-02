import { Router } from 'express';
import auth from '../../middleware/auth.js';
import isAprendiz from '../../middleware/isAprendiz.js';
import { gestionarCesion } from '../../controllers/aprendizController/cesionesController.js';

const router = Router();
router.post('/:id/cesiones', auth, isAprendiz, gestionarCesion);
router.patch('/:id/cesiones/:cesionId', auth, isAprendiz, gestionarCesion);
export default router;
