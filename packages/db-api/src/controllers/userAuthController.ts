import { Request, Response } from 'express';
import { handleErrorResponse, handleSuccessResponse } from '@/helpers';
import * as userService from '@/services/userAuth/userAuthService';

export const loginWithEmail = async (req: Request, res: Response) => {
  const { email } = req.body;
  console.log(`Login attempt with email: ${email}`);

  try {
    const response = await userService.loginWithEmail({
      email,
    });
    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error logging in with email: ${email}`,
      source: 'userAuthController.loginWithEmail',
    });
  }
};

export const validateLoginToken = async (req: Request, res: Response) => {
  const { loginToken } = req.body;

  try {
    const jwtSignedSession = await userService.validateLoginToken({
      loginToken,
    });

    res.cookie('session', jwtSignedSession, {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: 24 * 60 * 60 * 1000, // Cookie expiration time (1 day)
    });

    return handleSuccessResponse(res, { message: 'Login token validated' });
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error validating login token`,
      source: 'userAuthController.validateLoginToken',
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    await userService.logout({
      id: req.body.user.id as number,
    });

    res.cookie('session', '', {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: 0, // Expire the cookie
    });

    return handleSuccessResponse(res, { message: 'Logout Successful' });
  } catch (err) {
    return handleErrorResponse({
      res,
      error: err,
      message: `Internal Server Error`,
      source: 'userAuthController.logout',
    });
  }
};
