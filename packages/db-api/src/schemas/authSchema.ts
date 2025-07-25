import { AuthProvider } from '@prisma/client';
import { z } from 'zod';

export const passportUserSchema = z.object({
    providerUserId: z.string(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    photo: z.string().url().optional(),  
    provider : z.nativeEnum(AuthProvider)
  });