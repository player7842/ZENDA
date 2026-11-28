import { Router } from 'express';
import {
  createPrograma,
  updatePrograma,
  deletePrograma,
} from '../../controllers/adminController/programasController.js';
import auth from '../../middleware/auth.js';
import isAdmin from '../../middleware/isAdmin.js';

const router = Router();

router.post('/', auth, isAdmin, createPrograma);
router.put('/:id', auth, isAdmin, updatePrograma);
router.delete('/:id', auth, isAdmin, deletePrograma);

export default router;
