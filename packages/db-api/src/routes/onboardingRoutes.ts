import { createOnboarding } from '@/controllers/onboardingController';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import { validateData } from '@/middlewares/validateDataMiddleware';
import { createOnboardingSchema } from '@/schemas/onboardingSchema';
import { UserRole } from '@prisma/client';
import express from 'express';

const router = express.Router();

router.use(
  '/onboarding',
  authMiddleware,
  authRolesMiddleware([UserRole.ADMIN]),
);

router.post(
  '/onboarding',
  validateData(createOnboardingSchema),
  createOnboarding,
);

export default router;
