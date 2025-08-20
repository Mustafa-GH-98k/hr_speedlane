import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';

import { handleErrorResponse } from '@/helpers';
import { readPrisma } from '@/prisma';
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '@/errorHandlers/apiErrors';

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: () => void,
) => {
  const session = req.cookies.session;
  if (!session) {
    return handleErrorResponse({
      res,
      error: new UnauthorizedError('Unauthorized'),
      source: 'authMiddleware',
    });
  }

  if (!process.env.JWT_SECRET) {
    return handleErrorResponse({
      res,
      error: undefined,
      message: `Internal Server Error - Missing Environment Variable`,
      source: 'userAuthController.validateLoginToken',
    });
  }

  try {
    const decoded = jwt.verify(session, process.env.JWT_SECRET);
    const { sessionId } = decoded as { sessionId: string };

    const userSession = await readPrisma.userSession.findFirst({
      where: { sessionId },
      select: { userId: true },
    });

    if (!userSession) {
      return handleErrorResponse({
        res,
        error: new UnauthorizedError('Session invalid'),
        source: 'authMiddleware',
      });
    }

    const user = await readPrisma.user.findUnique({
      where: { id: userSession.userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        reportsToId: true,
        workSettingId: true,
        locationId: true,
      },
    });

    if (!user) {
      return handleErrorResponse({
        res,
        error: new NotFoundError('User not found'),
        source: 'authMiddleware',
      });
    }

    req.body.user = user;

    if (process.env.NODE_ENV === 'test') {
      console.log('ACESS TOKEN PLAYLOAD : ', decoded);
    }

    next();
  } catch (error) {
    return handleErrorResponse({
      res,
      status: 401,
      error,
      message: `Internal Server Error`,
      source: 'authMiddleware',
    });
  }
};

export const authRolesMiddleware = (roles: UserRole[]) => {
  return (req: Request, res: Response, next: () => void) => {
    try {
      if (!roles.includes(req.body.user.role)) {
        return handleErrorResponse({
          res,
          error: new ForbiddenError('Forbidden'),
          source: 'authRolesMiddleware',
        });
      }

      next();
    } catch (error) {
      return handleErrorResponse({
        res,
        status: 401,
        error,
        message: `Internal Server Error`,
        source: 'authRolesMiddleware',
      });
    }
  };
};
