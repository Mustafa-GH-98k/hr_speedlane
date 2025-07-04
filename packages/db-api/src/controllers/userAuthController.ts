import { Request, Response } from 'express';
import { handleErrorResponse, handleSuccessResponse } from '@/helpers';
import * as userAuthService from '@/services/userAuth/userAuthService';
import { COOKIE_ACCESS_TOKEN_EXPIRATION, COOKIE_REFRESH_TOKEN_EXPIRATION } from '@/constants';

export const loginWithEmail = async (req: Request, res: Response) => {
  const { email } = req.body;
  console.log(`Login attempt with email: ${email}`);

  try {
    const response = await userAuthService.loginWithEmail({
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
    const {jwtSignedSession , refreshToken} = await userAuthService.validateLoginToken({
      loginToken,
    });

    res.cookie('session', jwtSignedSession, {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: COOKIE_ACCESS_TOKEN_EXPIRATION, // Cookie expiration time (1 day)
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: COOKIE_REFRESH_TOKEN_EXPIRATION,
      // path: '/refresh', //only send on refresh route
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

export const refreshAccessToken = async (req: Request, res: Response) => {
  //refresh token should be existing in the cookie
  const refreshToken = req.cookies.refreshToken;

  try {
    const { jwtSignedSession , newRefreshToken} = await userAuthService.refreshAccessToken({
      refreshToken
    });

    res.cookie('session', jwtSignedSession, {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: 24 * 60 * 60 * 1000, // Cookie expiration time (1 day)
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: COOKIE_REFRESH_TOKEN_EXPIRATION,
      // path: '/refresh', //only send on refresh route
    });

    return handleSuccessResponse(res, { message: 'Token refreshed' });
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error validating login token`,
      source: 'userAuthController.validateLoginToken',
    });
  }
}

export const logout = async (req: Request, res: Response) => {
  try {
    await userAuthService.logout({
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
