import { z } from 'zod';
import {
  idParamSchema,
  IdSchemaAsNumberValidator,
  IdSchemaAsStringValidator,
  optionalStringFieldValidator,
  paginationSchema,
  stringFieldValidator,
} from '@/schemas/sharedSchema';

export const createUserSchema = z.object({
  body: z.object({
    firstName: stringFieldValidator('firstName'),
    lastName: stringFieldValidator('lastName'),
    role: z.enum(['ADMIN', 'EMPLOYEE', 'MANAGER'], {
      message: 'role must be one of ADMIN, EMPLOYEE, or MANAGER',
    }),
    email: z
      .string({ required_error: 'email is required' })
      .trim()
      .email({ message: 'Invalid email address format' }),
    locationId: IdSchemaAsNumberValidator('locationId'),
    reportsToId: IdSchemaAsNumberValidator('reportsToId').optional(),
    workSettingId: IdSchemaAsNumberValidator('workSettingId').optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    firstName: optionalStringFieldValidator('firstName'),
    lastName: optionalStringFieldValidator('lastName'),
    role: z
      .enum(['ADMIN', 'EMPLOYEE', 'MANAGER'], {
        message: 'role must be one of ADMIN, EMPLOYEE, or MANAGER',
      })
      .optional(),
    email: z
      .string()
      .trim()
      .email({ message: 'Invalid email address format' })
      .optional(),
    locationId: IdSchemaAsNumberValidator('locationId').optional(),
    reportsToId: IdSchemaAsNumberValidator('reportsToId').optional(),
    workSettingId: IdSchemaAsNumberValidator('workSettingId').optional(),
  }),
  ...idParamSchema.shape,
});

export const getUsersSchema = z.object({
  query: z.object({
    ...paginationSchema.shape,
    departmentId: IdSchemaAsStringValidator('departmentId').optional(),
    teamId: IdSchemaAsStringValidator('teamId').optional(),
    groupId: IdSchemaAsStringValidator('groupId').optional(),
    locationId: IdSchemaAsStringValidator('locationId').optional(),
  }),
});
