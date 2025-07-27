import passport, { AuthenticateOptions } from 'passport';
import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { passportUserSchema } from '@/schemas/authSchema';


  export const passportAuthMiddleware = (
    providerName: string,
    options: AuthenticateOptions = { scope : ['profile', 'email'] ,  prompt: 'login' }
  ) => {
    return passport.authenticate(providerName, options );
  };


  export const passportAuthCallbackMiddleware = (
    providerName: string,
    options: AuthenticateOptions = { session: false }
  ) => {
    return passport.authenticate(providerName, options);
  };

  export const validatePassportUserMiddleware = (providerName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = passportUserSchema.safeParse(req.user);

    if (!result.success) {
      return res.status(400).json({
        error: `Invalid user payload from ${providerName}`,
        details: result.error.flatten(),
      });
    }

    req.user = result.data;
    next();
  };
};
  