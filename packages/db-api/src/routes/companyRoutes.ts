import {
  getCompanyDetailsByUser,
  updateCompanyDetails,
} from '@/controllers/companyController';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import { validateData } from '@/middlewares/validateDataMiddleware';
import { updateCompanyDetailsSchema } from '@/schemas/companySchema';
import { UserRole } from '@prisma/client';
import express from 'express';

const router = express.Router();

router.use('/company', authMiddleware);

router.get('/company/user', getCompanyDetailsByUser);

//add data validation zod
router.patch(
  '/company/update/:id',
  authRolesMiddleware([UserRole.ADMIN]),
  validateData(updateCompanyDetailsSchema),
  updateCompanyDetails,
);

export default router;
