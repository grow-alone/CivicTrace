import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/authValidators.js';
import { requireAuth, requireCsrf } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  forgotPassword,
  getConfig,
  googleCallback,
  googleStatus,
  login,
  logout,
  me,
  register,
  resetPassword,
  startGoogleLogin,
} from '../controllers/authController.js';
import {
  googleLimiter,
  loginLimiter,
  passwordResetLimiter,
  registerLimiter,
} from '../middleware/rateLimit.js';

export const authRouter = Router();

authRouter.get('/config', getConfig);

authRouter.post('/login', loginLimiter, validateBody(loginSchema), asyncHandler(login));
authRouter.post('/register', registerLimiter, validateBody(registerSchema), asyncHandler(register));

authRouter.get('/google', googleLimiter, startGoogleLogin);
authRouter.get('/google/status', googleLimiter, googleStatus);
authRouter.get('/google/callback', googleLimiter, asyncHandler(googleCallback));

authRouter.post('/logout', requireAuth, requireCsrf, logout);
authRouter.get('/me', requireAuth, me);

authRouter.post(
  '/forgot-password',
  passwordResetLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(forgotPassword),
);
authRouter.post(
  '/reset-password',
  passwordResetLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(resetPassword),
);
