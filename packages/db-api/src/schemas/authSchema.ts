import { AuthProvider } from '@prisma/client';
import { z } from 'zod';
import {
  emailFieldValidator,
  enumFieldValidator,
  optionalUrlFieldValidator,
  stringFieldValidator,
  optionalStringFieldValidatorWithDefault,
  passwordStrengthValidator,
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

export const registerWithEmailUserSchema = z.object({
  body: z.object({
    email: emailFieldValidator('email'),
    password: passwordStrengthValidator('password'),
    firstName: stringFieldValidator('firstName'),
    lastName: stringFieldValidator('lastName'),
  }),
});


export const checkEmailSchema = z.object({
  query: z.object({
    email: emailFieldValidator('email'),
  }),
});