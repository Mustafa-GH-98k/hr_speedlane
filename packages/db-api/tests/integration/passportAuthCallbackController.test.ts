import { passportAuthCallback } from '@/controllers/userAuthController';
import { passportAuthCallback as mockServiceCallback } from '@/services/userAuth/providers/passportAuthProvider';
import { handleErrorResponse } from '@/helpers';
import {
  COOKIE_ACCESS_TOKEN_EXPIRATION,
  COOKIE_REFRESH_TOKEN_EXPIRATION,
} from '@/constants';
import redis from '@/redis';
import { Request, Response } from 'express';

jest.mock('@/services/userAuth/providers/passportAuthProvider');
jest.mock('@/helpers');

describe('passportAuthCallback controller', () => {
  afterAll(async () => {
    //! temporary fix
    await redis.quit();
  });

  const mockReq: Partial<Request> = {
    user: {
      providerUserId: 'abc123',
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      provider: 'GOOGLE',
    },
  };

  const mockRes: Partial<Response> = {
    cookie: jest.fn(),
    redirect: jest.fn(),
    set: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should set cookies and redirect on success', async () => {
    (mockServiceCallback as jest.Mock).mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    await passportAuthCallback(mockReq as Request, mockRes as Response);

    expect(mockRes.cookie).toHaveBeenCalledWith(
      'session',
      'access-token',
      expect.objectContaining({
        httpOnly: true,
        secure: expect.any(Boolean),
        sameSite: 'strict',
        maxAge: COOKIE_ACCESS_TOKEN_EXPIRATION,
      }),
    );

    expect(mockRes.cookie).toHaveBeenCalledWith(
      'refreshToken',
      'refresh-token',
      expect.objectContaining({
        httpOnly: true,
        secure: expect.any(Boolean),
        sameSite: 'strict',
        maxAge: COOKIE_REFRESH_TOKEN_EXPIRATION,
      }),
    );

    expect(mockRes.cookie).toHaveBeenCalledWith(
      'loggedIn',
      '1',
      expect.objectContaining({
        httpOnly: false,
        secure: expect.any(Boolean),
        sameSite: 'strict',
      }),
    );

    expect(mockRes.redirect).toHaveBeenCalledWith(
      `${process.env.FRONTEND_ORIGIN}/auth/success`,
    );
  });

  it('should handle errors and redirect to login error page', async () => {
    const error = new Error('Fake failure');
    (mockServiceCallback as jest.Mock).mockRejectedValue(error);

    await passportAuthCallback(mockReq as Request, mockRes as Response);

    expect(mockRes.set).toHaveBeenCalledWith(
      'Location',
      `${process.env.FRONTEND_ORIGIN}/login/error`,
    );

    expect(handleErrorResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        res: mockRes,
        error,
        message: 'Internal Server Error',
        source: 'userAuthController.passportAuthCallback',
        status: 302,
      }),
    );
  });
});
