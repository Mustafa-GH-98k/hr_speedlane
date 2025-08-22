import { Request, Response } from 'express';
import { handleErrorResponse, handleSuccessResponse } from '@/helpers';
import * as userAuthService from '@/services/userAuth/userAuthService';
import {
  COOKIE_ACCESS_TOKEN_EXPIRATION,
  COOKIE_REFRESH_TOKEN_EXPIRATION,
} from '@/constants';
import { AuthProvider } from '@prisma/client';
import * as passportAuthProvider from '@/services/userAuth/providers/passportAuthProvider';

export const loginWithEmail = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  console.log(`Login attempt with email: ${email}`);

  try {
    const response = await userAuthService.loginWithEmail({
      email,
      password,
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
    const { accessToken, refreshToken } =
      await userAuthService.validateLoginToken({
        loginToken,
      });

    res.cookie('session', accessToken, {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: COOKIE_ACCESS_TOKEN_EXPIRATION,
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
    const { accessToken, newRefreshToken } =
      await userAuthService.refreshAccessToken({
        refreshToken,
      });

    res.cookie('session', accessToken, {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: COOKIE_ACCESS_TOKEN_EXPIRATION,
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: COOKIE_REFRESH_TOKEN_EXPIRATION,
      // path: '/refresh', //only send on refresh route
    });

    return handleSuccessResponse(res, { message: 'Token has been refreshed' });
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error refreshing access token`,
      source: 'userAuthController.refreshAccessToken',
    });
  }
};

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

    res.cookie('refreshToken', '', {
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

export const passportAuthCallback = async (req: Request, res: Response) => {
  const { providerUserId, firstName, lastName, email, photoUrl, provider } =
    req.user as {
      providerUserId: string;
      firstName: string;
      lastName: string;
      email: string;
      photoUrl?: string;
      provider: AuthProvider;
    };

  try {
    const { accessToken, refreshToken } =
      await passportAuthProvider.passportAuthCallback({
        providerUserId,
        firstName,
        lastName,
        email,
        _photoUrl: photoUrl,
        provider,
      });

    res.cookie('session', accessToken, {
      httpOnly: true, // cookie inaccessible to JavaScript
      secure: process.env.NODE_ENV !== 'development', // Ensure it's only sent over HTTPS
      sameSite: 'strict', // Strict CSRF prevention
      maxAge: COOKIE_ACCESS_TOKEN_EXPIRATION,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: COOKIE_REFRESH_TOKEN_EXPIRATION,
      // path: '/refresh', //only send on refresh route
    });

    res.cookie('loggedIn', '1', {
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      httpOnly: false,
    });
    res.redirect(`${process.env.FRONTEND_ORIGIN!}/auth/success`); // redirect to front
  } catch (err) {
    res.set('Location', `${process.env.FRONTEND_ORIGIN}/login/error`); // redirect to failed auth page

    return handleErrorResponse({
      res,
      error: err,
      message: `Internal Server Error`,
      source: 'userAuthController.passportAuthCallback',
      status: 302,
    });
  }
};

export const registerWithEmail = async (req: Request, res: Response) => {
  const { firstName, lastName, email, password } = req.body;

  try {
    const { accessToken, refreshToken } =
      await userAuthService.registerWithEmail({
        firstName,
        lastName,
        email,
        password,
      });

    res.cookie('session', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: COOKIE_ACCESS_TOKEN_EXPIRATION,
    });

    //TODO update refresh token path
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: COOKIE_REFRESH_TOKEN_EXPIRATION,
    });

    return handleSuccessResponse(res, { message: 'User has been registered' });
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error registering  with email: ${email}`,
      source: 'userAuthController.registerWithEmail',
    });
  }
};

export const checkEmailAvailability = async (req: Request, res: Response) => {
  const { email } = req.query;

  try {
    const response = await userAuthService.checkEmailAvailability(
      email as string,
    );
    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error checking email: ${email}`,
      source: 'authController.checkEmail',
    });
  }
};
