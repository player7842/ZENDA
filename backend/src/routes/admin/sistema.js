import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  diagnosticar,
  descargarRespaldo,
} from '../../controllers/adminController/sistemaController.js';
import auth from '../../middleware/auth.js';
import isAdmin from '../../middleware/isAdmin.js';

const router = Router();
const limiteRespaldo = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => String(req.user.usuario_id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Demasiados intentos de copia. Intenta de nuevo en unos minutos.' },
});

router.use(auth, isAdmin);
router.get('/diagnostico', diagnosticar);
router.post('/respaldo', limiteRespaldo, descargarRespaldo);

export default router;
