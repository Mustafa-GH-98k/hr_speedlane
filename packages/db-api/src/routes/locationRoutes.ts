import { getLocationsSchema } from '@/schemas/locationSchema';
import express from 'express';
import { validateData } from '@/middlewares/validateDataMiddleware';
import { getAllLocations } from '@/controllers/locationController';
import { UserRole } from '@prisma/client';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';

const router = express.Router();

router.use(
  '/locations',
  authMiddleware,
  authRolesMiddleware([UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]),
);

router.get('/locations', validateData(getLocationsSchema), async (req, res) =>
  getAllLocations(req, res),
);

export default router;
