import { Strategy as GoogleStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import passport from 'passport';
import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { googleUserSchema } from '@/schemas/authSchema';

export const googleAuthMiddleware = passport.authenticate('google', {
    scope: ['profile', 'email'],
  });

  export const googleAuthCallbackMiddleware = passport.authenticate('google', {
    session: false,
  });

  export const githubAuthMiddleware = passport.authenticate('github', {
    scope: ['profile', 'email'],
  });

  export const githubAuthCallbackMiddleware = passport.authenticate('github', {
    session: false,
  });

  export const validateGoogleUserMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const result = googleUserSchema.safeParse(req.user);
  
    if (!result.success) {
      return res.status(400).json({
        error: 'Invalid user payload from Google',
        details: result.error.flatten(),
      });
    }
  
    req.user = result.data; 
    next();
  };
  