import { AuthProvider } from '@prisma/client';
import { z } from 'zod';
import {
  emailFieldValidator,
  enumFieldValidator,
  optionalUrlFieldValidator,
  stringFieldValidator,
  optionalStringFieldValidatorWithDefault,
} from './sharedSchema';

export const passportUserSchema = z.object({
  providerUserId: stringFieldValidator('providerUserId'),
  firstName: optionalStringFieldValidatorWithDefault(
    'firstName',
    'YourFirstName',
  ),
  lastName: optionalStringFieldValidatorWithDefault('lastName', 'YourLastName'),
  email: emailFieldValidator('email'),
  photo: optionalUrlFieldValidator('photo'),
  provider: enumFieldValidator('provider', AuthProvider),
});
