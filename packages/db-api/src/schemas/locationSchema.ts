import { z } from 'zod';

import {
  idParamSchema,
  IdSchemaAsNumberValidator,
  optionalStringFieldValidator,
  paginationSchema,
  stringFieldValidator,
} from '@/schemas/sharedSchema';

export const createLocationSchema = z.object({
  body: z.object({
    name: stringFieldValidator('name'),
    country: stringFieldValidator('country'),
    city: stringFieldValidator('city'),
    address: stringFieldValidator('address'),
    workSettingId: IdSchemaAsNumberValidator('workSettingId').optional(),
  }),
});

export const updateLocationSchema = z.object({
  body: z.object({
    name: optionalStringFieldValidator('name'),
    country: optionalStringFieldValidator('country'),
    city: optionalStringFieldValidator('city'),
    address: optionalStringFieldValidator('address'),
    workSettingId: IdSchemaAsNumberValidator('workSettingId').optional(),
  }),
  ...idParamSchema.shape,
});

export const getLocationsSchema = z.object({
  query: z.object({
    ...paginationSchema.shape,
  }),
});
