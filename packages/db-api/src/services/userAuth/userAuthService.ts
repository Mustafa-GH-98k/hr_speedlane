import { readPrisma, writePrisma, jobsPrisma } from '@/prisma';
import { v4 as uuidv4 } from 'uuid';
import { JobStatus, JobType } from '@prisma/client';
import jwt from 'jsonwebtoken';
import {
  BadRequestError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
} from '@/errorHandlers/apiErrors';
import redis, { generateCacheKey, RedisResource } from '@/redis';
import { ACCESS_TOKEN_EXPIRATION } from '@/constants';
import bcrypt from 'bcrypt';
import {
  getLoginTokenExpiration,
  getRefreshTokenExpiration,
} from '@/utils/tokenExpiry';

interface LoginWithEmailParams {
  email: string;
  password: string;
}

interface ValidateLoginTokenParams {
  loginToken: string;
}

interface RefreshAccessTokenParams {
  refreshToken: string;
}

interface LogoutParams {
  id: number;
}

export const generateLoginToken = async (userId: number) => {
  const loginToken = uuidv4();
  if (process.env.NODE_ENV === 'development') {
    console.log(`Generated login token: ${loginToken} for userID ${userId}`);
  }

  // Set expiration date to 5 minutes
  const loginTokenExpiresAt = getLoginTokenExpiration();

  // Store the token in the UserAuth table
  await writePrisma.userAuth.upsert({
    where: { userId: userId },
    update: {
      loginToken,
      loginTokenExpiresAt,
    },
    create: {
      userId: userId,
      loginToken,
      loginTokenExpiresAt,
    },
  });

  return loginToken;
};

export const loginWithEmail = async ({
  email,
  password,
}: LoginWithEmailParams) => {
  /* 
    Generates a login token lasting 5 minutes
    Dispatches a job to send a magic link to the user
    Follows an optimistic approach returning that the email was successfully sent
  */

  if (!email) {
    throw new BadRequestError('Email is required');
  }

  if (!password) {
    throw new BadRequestError('Password is required');
  }

  const user = await readPrisma.user.findUnique({
    where: { email, deletedAt: null },
  });

  if (!user) {
    throw new NotFoundError('Invalid credentials');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const cacheKey = generateCacheKey(RedisResource.LoginAttempt, { email });
  const cachedData = await redis.get(cacheKey);
  if (cachedData) {
    throw new TooManyRequestsError(
      'Too many login attempts. Please try again in 2 minutes',
    );
  }

  await redis.set(cacheKey, 1, 'EX', 120);

  const loginToken = await generateLoginToken(user.id);

  await jobsPrisma.job.create({
    data: {
      type: JobType.SEND_LOGIN_EMAIL,
      priority: 500,
      status: JobStatus.PENDING,
      email,
      payload: {
        token: loginToken,
      },
    },
  });

  return {
    message: 'Email sent successfully!',
  };
};

export const validateLoginToken = async ({
  loginToken,
}: ValidateLoginTokenParams) => {
  /*
    Validates login token
    Generate session + refresh token for user in DB
    Create and returns access token with payload session : { sessionId: string,refreshToken: string }
    On the controller level , save access token in user's cookies
  */

  if (!process.env.JWT_SECRET) {
    throw new Error('Internal Server Error - Missing Environment Variable');
  }

  if (!loginToken || loginToken.length < 10) {
    throw new BadRequestError('Invalid login token');
  }

  // Find the auth record with the provided loginToken
  const userAuth = await readPrisma.userAuth.findFirst({
    where: { loginToken },
  });

  if (!userAuth || userAuth.loginToken !== loginToken) {
    throw new UnauthorizedError('Invalid login token');
  }

  if (
    userAuth.loginTokenExpiresAt &&
    new Date() > userAuth.loginTokenExpiresAt
  ) {
    await writePrisma.userAuth.update({
      where: { userId: userAuth.userId },
      data: {
        loginToken: null,
      },
    });

    throw new UnauthorizedError('Login token has expired');
  }

  const sessionId = uuidv4();
  const refreshToken = uuidv4();
  const refreshTokenExpiresAt = getRefreshTokenExpiration();
  const userId = userAuth.userId;
  const userRole = await readPrisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  const session_jwt_playload = {
    sessionId,
    userId,
    userRole,
  };

  await writePrisma.userAuth.update({
    where: { userId: userAuth.userId },
    data: {
      loginToken: null,
      refreshToken,
      sessionId,
      refreshTokenExpiresAt,
    },
  });

  const accessToken = jwt.sign(session_jwt_playload, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRATION,
  });

  return { accessToken, refreshToken };
};

export const refreshAccessToken = async ({
  refreshToken,
}: RefreshAccessTokenParams) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('Internal Server Error - Missing Environment Variable');
  }

  if (!refreshToken || refreshToken.length < 10) {
    throw new BadRequestError('Invalid refresh token');
  }

  const userAuth = await readPrisma.userAuth.findFirst({
    where: { refreshToken },
  });

  if (!userAuth || userAuth.refreshToken !== refreshToken) {
    throw new UnauthorizedError('Invalid refresh token');
  }

  if (
    userAuth.refreshTokenExpiresAt &&
    new Date() > userAuth.refreshTokenExpiresAt
  ) {
    //invalidate session
    await writePrisma.userAuth.update({
      where: { id: userAuth.id },
      data: {
        sessionId: null,
        refreshToken: null,
      },
    });

    throw new UnauthorizedError('Session has expired');
  }

  //TODO keep track of previous refresh token (next steps , might increase overhead)
  const sessionId = userAuth.sessionId;
  const newRefreshToken = uuidv4(); //rotate refresh token
  const userId = userAuth.userId;
  const userRole = await readPrisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  const session_jwt_payload = {
    sessionId,
    userId,
    userRole,
  };

  await writePrisma.userAuth.update({
    where: { userId: userAuth.userId },
    data: {
      refreshToken: newRefreshToken,
      sessionId,
    },
  });

  const accessToken = jwt.sign(session_jwt_payload, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRATION,
  });

  return { accessToken, newRefreshToken };
};

export const logout = async ({ id }: LogoutParams) => {
  // TODO check if user exists
  await writePrisma.userAuth.update({
    where: { userId: id },
    data: {
      loginToken: null,
      refreshToken: null,
      sessionId: null,
    },
  });

  return { message: 'Logout Successful' };
};
