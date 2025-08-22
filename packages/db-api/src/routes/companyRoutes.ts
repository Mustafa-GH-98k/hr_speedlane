import {
  checkSubdomain,
  getCompanyDetailsByUser,
  updateCompanyDetails,
} from '@/controllers/companyController';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import { validateData } from '@/middlewares/validateDataMiddleware';
import {
  checkSubdomainSchema,
  updateCompanyDetailsSchema,
} from '@/schemas/companySchema';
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

router.get(
  '/company/check-subdomain',
  validateData(checkSubdomainSchema),
  checkSubdomain,
);

export default router;
