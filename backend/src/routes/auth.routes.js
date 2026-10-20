import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  changePassword,
} from '../controllers/auth.controller.js';
import authenticate from '../middleware/authenticate.js';
import validateRequest from '../middleware/validateRequest.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  changePasswordSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validateRequest(registerSchema), register);
router.post('/login', authLimiter, validateRequest(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.post('/forgot-password', validateRequest(forgotPasswordSchema), forgotPassword);
router.post('/change-password', authenticate, validateRequest(changePasswordSchema), changePassword);

export default router;
