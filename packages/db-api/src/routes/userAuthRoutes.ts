import express from 'express';
import {
  loginWithEmail,
  validateLoginToken,
  logout,
  refreshAccessToken,
  googleAuthCallback,
} from '@/controllers/userAuthController';
import { UserRole } from '@prisma/client';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import { googleAuthMiddleware, googleAuthCallbackMiddleware, validateGoogleUserMiddleware, githubAuthMiddleware, githubAuthCallbackMiddleware } from '@/middlewares/passportMiddleware';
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

router.get('/auth/google', googleAuthMiddleware);
router.get('/auth/google/callback', googleAuthCallbackMiddleware , validateGoogleUserMiddleware,  googleAuthCallback);

router.get('/auth/github', githubAuthMiddleware);
router.get('/auth/github/callback', githubAuthCallbackMiddleware , validateGoogleUserMiddleware,  googleAuthCallback);

export default router;
