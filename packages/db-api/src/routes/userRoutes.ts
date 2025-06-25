import express from 'express';

import {
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
  getAllUsersCount,
  activateUser,
  unassignManager,
} from '@/controllers/userController';
import {
  authMiddleware,
  authRolesMiddleware,
} from '@/middlewares/authMiddleware';
import { UserRole } from '@prisma/client';
import { validateData } from '@/middlewares/validateDataMiddleware';
import { idParamSchema } from '@/schemas/sharedSchema';
import {
  createUserSchema,
  getUsersSchema,
  updateUserSchema,
} from '@/schemas/userSchema';

const router = express.Router();

router.use(
  '/users',
  authMiddleware,
  authRolesMiddleware([UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]),
);

router.get('/users', validateData(getUsersSchema), (req, res) =>
  getAllUsers(req, res),
);
router.get('/users/count', validateData(getUsersSchema), getAllUsersCount);
router.get('/users/me', getUserById);
router.get('/users/:id', validateData(idParamSchema), getUserById);
router.post(
  '/users',
  authRolesMiddleware([UserRole.ADMIN]),
  validateData(createUserSchema),
  createUser,
);
router.put(
  '/users/:id',
  authRolesMiddleware([UserRole.ADMIN]),
  validateData(updateUserSchema),
  updateUser,
);
router.put(
  '/users/:id/activate',
  authRolesMiddleware([UserRole.ADMIN]),
  validateData(idParamSchema),
  activateUser,
);
router.delete(
  '/users/:id',
  authRolesMiddleware([UserRole.ADMIN]),
  validateData(idParamSchema),
  deleteUser,
);
router.patch(
  '/users/:id/unassign-manager',
  authRolesMiddleware([UserRole.ADMIN]),
  validateData(idParamSchema),
  unassignManager,
);

export default router;
