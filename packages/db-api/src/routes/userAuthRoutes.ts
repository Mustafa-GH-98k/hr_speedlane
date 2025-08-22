import express from 'express';
import {
  loginWithEmail,
  validateLoginToken,
  logout,
  refreshAccessToken,
  passportAuthCallback,
  registerWithEmail,
  checkEmailAvailability,
} from '@/controllers/userAuthController';
import { UserRole } from '@prisma/client';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import {
  passportAuthMiddleware,
  passportAuthCallbackMiddleware,
  validatePassportUserMiddleware as validatePassportUserMiddleware,
} from '@/middlewares/passportMiddleware';
import { validateData } from '@/middlewares/validateDataMiddleware';
import {
  checkEmailSchema,
  registerWithEmailUserSchema,
} from '@/schemas/authSchema';

const router = express.Router();

router.get(
  '/auth/check-email',
  validateData(checkEmailSchema),
  checkEmailAvailability,
);

router.post(
  '/logout',
  authMiddleware,
  authRolesMiddleware([UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]),
  logout,
);

router.post('/login', loginWithEmail);
router.post(
  '/register',
  validateData(registerWithEmailUserSchema),
  registerWithEmail,
);

router.post('/validate-token', validateLoginToken);
router.get('/refresh-token', refreshAccessToken);

router.get('/auth/google', passportAuthMiddleware('google'));
router.get(
  '/auth/google/callback',
  passportAuthCallbackMiddleware('google'),
  validatePassportUserMiddleware('google'),
  passportAuthCallback,
);

router.get(
  '/auth/auth0',
  passportAuthMiddleware('auth0', {
    scope: ['profile', 'email', 'openid'],
    prompt: 'login',
  }),
);
router.get(
  '/auth/auth0/callback',
  passportAuthCallbackMiddleware('auth0', { session: false }),
  validatePassportUserMiddleware('auth0'),
  passportAuthCallback,
);

export default router;
