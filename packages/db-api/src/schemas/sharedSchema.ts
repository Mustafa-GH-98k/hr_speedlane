import { z } from 'zod';

export const IdSchemaAsStringValidator = (fieldName: string) =>
  z
    .string()
    .min(1, { message: `${fieldName} is required` })
    .regex(/^\d+$/, { message: `${fieldName} must be a positive integer` })
    .transform((val) => parseInt(val, 10))
    .refine((val) => val >= 1, {
      message: `${fieldName} must be greater than or equal to 1`,
    });

export const IdSchemaAsNumberValidator = (fieldName: string) =>
  z
    .number()
    .int({ message: `${fieldName} must be an integer` })
    .positive({ message: `${fieldName} must be a positive number` });

export const stringFieldValidator = (fieldName: string) =>
  z
    .string({ required_error: `${fieldName} is required` })
    .trim()
    .min(1, { message: `${fieldName} is required` });

export const dateValidator = (fieldName: string) =>
  z
    .string({ required_error: `${fieldName} is required` })
    .refine((val) => !isNaN(new Date(val).getTime()), {
      message: `${fieldName} must be a valid date`,
    });

export const optionalStringFieldValidator = (fieldName: string) =>
  z
    .string()
    .trim()
    .min(1, { message: `${fieldName} is required` })
    .optional();

export const paginationSchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, { message: `page must be a positive integer` })
    .optional()
    .transform((val) => (val ? Number(val) : 0)),
  limit: z
    .string()
    .regex(/^\d+$/, { message: `limit must be a positive integer` })
    .optional()
    .transform((val) => (val ? Number(val) : 10)),
});

export const idParamSchema = z.object({
  params: z.object({
    id: IdSchemaAsStringValidator('id'),
  }),
});
