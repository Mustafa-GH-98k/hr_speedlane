import { z } from 'zod';

export const googleUserSchema = z.object({
    providerUserId: z.string(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    photo: z.string().url().optional(),  
  });