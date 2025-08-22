import { EnumLike, z } from 'zod';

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

export const stringFieldValidator = (
  fieldName: string,
  minLength: number = 1,
  customMessage?: string,
) =>
  z
    .string({ required_error: `${fieldName} is required` })
    .trim()
    .min(minLength, customMessage ?? { message: `${fieldName} is required` });

export const dateValidator = (fieldName: string) =>
  z
    .string({ required_error: `${fieldName} is required` })
    .refine((val) => !isNaN(new Date(val).getTime()), {
      message: `${fieldName} must be a valid date`,
    });

export const optionalStringFieldValidator = (
  fieldName: string,
  minLength: number = 1,
  customMessage?: string,
) =>
  z
    .string()
    .trim()
    .min(minLength, customMessage ?? { message: `${fieldName} is required` })
    .optional();

export const optionalStringFieldValidatorWithDefault = (
  fieldName: string,
  defaultValue: string,
) =>
  z
    .string({ required_error: `${fieldName} is required` })
    .trim()
    .optional()
    .transform((val) => (val === '' || val === undefined ? defaultValue : val));
// comparision with '' for json requests , undefined for TS objects for passport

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

export const emailFieldValidator = (fieldName: string) =>
  stringFieldValidator(fieldName).email({ message: 'Invalid email address' });

export const optionalUrlFieldValidator = (fieldName: string) =>
  z
    .string()
    .trim()
    .min(1, { message: `${fieldName} is required` })
    .url({ message: `Invalid URL` })
    .optional();

//TODO research proper way to add custom error to zod nativeEnum
export const enumFieldValidator = (fieldName: string, enumType: EnumLike) =>
  z.nativeEnum(enumType, {
    required_error: `${fieldName} is required`,
  });

export const optionalEnumFieldValidator = (
  fieldName: string,
  enumType: EnumLike,
) =>
  z
    .nativeEnum(enumType, {
      required_error: `${fieldName} is required`,
    })
    .optional();

export const passwordStrengthValidator = (fieldName: string = 'Password') =>
  z
    .string()
    .min(8, { message: `${fieldName} must be at least 8 characters long` })
    .regex(/[A-Z]/, {
      message: `${fieldName} must contain at least one uppercase letter`,
    })
    .regex(/[a-z]/, {
      message: `${fieldName} must contain at least one lowercase letter`,
    })
    .regex(/[0-9]/, {
      message: `${fieldName} must contain at least one number`,
    })
    .regex(/[^A-Za-z0-9]/, {
      message: `${fieldName} must contain at least one special character`,
    });

export const positiveNumberParamValidator = (fieldName: string) =>
  z.coerce
    .number({ message: `${fieldName} route parameter must be a number` })
    .int({ message: `${fieldName} route parameter must be an integer` })
    .positive({
      message: `${fieldName} route parameter must be a positive number`,
    });
