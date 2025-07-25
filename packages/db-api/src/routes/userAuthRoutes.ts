import express from 'express';
import {
  loginWithEmail,
  validateLoginToken,
  logout,
  refreshAccessToken,
 passportAuthCallback,
} from '@/controllers/userAuthController';
import { UserRole } from '@prisma/client';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import { passportAuthMiddleware, passportAuthCallbackMiddleware, validatePassportUserMiddleware as validatePassportUserMiddleware } from '@/middlewares/passportMiddleware';
import { validateData } from '@/middlewares/validateDataMiddleware';

const router = express.Router();

router.post(
  '/logout',
  authMiddleware,
  authRolesMiddleware([UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]),
  logout,
);

router.post('/login', loginWithEmail);
router.post('/validate-token', validateLoginToken);
router.get('/refresh-token', refreshAccessToken);

router.get('/auth/google', passportAuthMiddleware('google'));
router.get('/auth/google/callback', passportAuthCallbackMiddleware("google") , validatePassportUserMiddleware("google"),  passportAuthCallback);

export default router;
