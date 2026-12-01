// Rutas de autenticación

import { Router } from 'express';
import { protegerCSRF } from '../../middleware/csrf.js';
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  refresh,
  logout,
} from '../../controllers/adminController/authController.js';

const router = Router();

// Rutas públicas
router.post('/register', register);
router.post('/login', protegerCSRF, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);
router.post('/refresh', protegerCSRF, refresh);
router.post('/logout', protegerCSRF, logout);

export default router;
