import { Response } from 'express';
import { ErrorCodes, NotFoundError } from '@/errorHandlers/apiErrors';
import { ApiError } from '@/errorHandlers';
import { ZodError, ZodIssue } from 'zod';
import net from 'net';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import bcrypt from 'bcrypt';
import { readPrisma } from './prisma';
import { UserRole } from '@prisma/client';

const PRISMA_NOT_FOUND_ERROR_CODES = ['P2025', 'P2001'];

interface HandleResponseArgs {
  res: Response;
  error: unknown;
  message?: string;
  source: string;
  status?: number;
  reqBodyJson?: string;
}

const isValidData = (data: unknown) =>
  typeof data === 'object' &&
  data !== null &&
  ('data' in data || 'count' in data);

export const handleSuccessResponse = (res: Response, data?: unknown) => {
  if (!data) {
    return res.status(204).send();
  }

  if (isValidData(data)) {
    return res.status(200).json(data);
  }

  return res.status(201).json(data);
};

export const handleErrorResponse = ({
  res,
  error,
  message,
  source,
  status,
  reqBodyJson,
}: HandleResponseArgs) => {
  let errorMessage: string | string[] = message || '';
  let errorStatus = status || ErrorCodes.INTERNAL_SERVER_ERROR;

  if (error instanceof ZodError) {
    errorMessage = error.errors.map((issue: ZodIssue) => issue.message);
  } else if (error instanceof Error && error.message) {
    errorMessage = error.message;
  }

  if (!status) {
    if (error instanceof ZodError) {
      errorStatus = 400;
    } else if (error instanceof ApiError) {
      errorStatus = error.statusCode;
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    console.log(
      `Error in ${source}: ${errorMessage} - Request Body: ${reqBodyJson}`,
    );
  }
  res.status(errorStatus).json({ message: errorMessage });
};

export const checkPortInUse = (port: number) => {
  return new Promise((resolve, reject) => {
    const tester = net
      .createServer()
      .once('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          resolve(true); // Port is in use
        } else {
          reject(err); // Other error
        }
      })
      .once('listening', () => {
        tester.close(() => resolve(false)); // Port is not in use
      })
      .listen(port);
  });
};

export const handlePrismaError = ({
  error,
  message,
}: {
  error: unknown;
  message?: string;
}) => {
  if (error instanceof PrismaClientKnownRequestError) {
    if (PRISMA_NOT_FOUND_ERROR_CODES.includes(error.code)) {
      throw new NotFoundError(message);
    }
  }
  throw error;
};

export const hashPassword = async (password: string) =>
  await bcrypt.hash(password, 10);

// TODO refactor login to use this
export const comparePassword = async (password: string, hash: string) =>
  await bcrypt.compare(password, hash);

export const hasCompletedOnboarding = async (userId: number) => {
  const user = await readPrisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      companyOwner: true,
      companyOwnerRole: true,
    },
  });

  //is user admin ?
  if (!user || user?.role !== UserRole.ADMIN) {
    return null; // return null for none admins
  }

  //NOTE : separate checks for the two below as if one exists but the other don't --> some error has happened

  // is there a company for this user?
  if (!!user?.companyOwner && user?.companyOwner.userId == userId) {
    return true;
  }

  // is there a company role for this user?
  if (!!user?.companyOwnerRole && user?.companyOwnerRole.userId == userId) {
    return true;
  }

  return false;
};

export const userBelongsToCompany = async (
  userId: number,
  companyId: number,
) => {
  //TODO check if including user and company and returning them reduces the cost by removing subsequent queries
  const userCompany = await readPrisma.userCompany.findUnique({
    where: {
      userId: userId,
      companyId: companyId,
    },
  });
  return !!userCompany;
};
