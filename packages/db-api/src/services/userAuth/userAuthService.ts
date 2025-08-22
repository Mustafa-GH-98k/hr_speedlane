import { readPrisma, writePrisma, jobsPrisma } from '@/prisma';
import { v4 as uuidv4 } from 'uuid';
import { JobStatus, JobType, UserRole } from '@prisma/client';
import jwt from 'jsonwebtoken';
import {
  BadRequestError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
} from '@/errorHandlers/apiErrors';
import redis, { generateCacheKey, RedisResource } from '@/redis';
import { ACCESS_TOKEN_EXPIRATION, COMPANY_ID } from '@/constants';
import bcrypt from 'bcrypt';
import {
  getLoginTokenExpiration,
  getRefreshTokenExpiration,
} from '@/utils/tokenExpiry';
import { hashPassword } from '@/helpers';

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

interface RegisterParams {
  firstName: string;
  lastName: string;
  password: string;
  email: string;
}

export const generateLoginToken = async (userId: number) => {
  const loginToken = uuidv4();
  if (process.env.NODE_ENV === 'development') {
    console.log(`Generated login token: ${loginToken} for userID ${userId}`);
  }

  // Set expiration date to 5 minutes
  const loginTokenExpiresAt = getLoginTokenExpiration();

  // Store the token in the UserAuth table
  await writePrisma.userSession.upsert({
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
    include: {
      userPassword: true,
    },
  });

  if (!user) {
    throw new NotFoundError('Invalid credentials');
  }

  const userPassword = user.userPassword;

  if (!userPassword) {
    throw new NotFoundError('Invalid credentials');
  }

  const isPasswordValid = await bcrypt.compare(password, userPassword.password);

  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid credentials'); // TODO change the unauthorized error to notfound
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
  const userSession = await readPrisma.userSession.findFirst({
    where: { loginToken },
  });

  if (!userSession || userSession.loginToken !== loginToken) {
    throw new UnauthorizedError('Invalid login token');
  }

  if (
    userSession.loginTokenExpiresAt &&
    new Date() > userSession.loginTokenExpiresAt
  ) {
    await writePrisma.userSession.update({
      where: { userId: userSession.userId },
      data: {
        loginToken: null,
      },
    });

    throw new UnauthorizedError('Login token has expired');
  }

  const sessionId = uuidv4();
  const refreshToken = uuidv4();
  const refreshTokenExpiresAt = getRefreshTokenExpiration();
  const userId = userSession.userId;
  const userRole = await readPrisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  const session_jwt_playload = {
    sessionId,
    userId,
    userRole,
  };

  await writePrisma.userSession.update({
    where: { userId: userSession.userId },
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

  const userSession = await readPrisma.userSession.findFirst({
    where: { refreshToken },
  });

  if (!userSession || userSession.refreshToken !== refreshToken) {
    throw new UnauthorizedError('Invalid refresh token');
  }

  if (
    userSession.refreshTokenExpiresAt &&
    new Date() > userSession.refreshTokenExpiresAt
  ) {
    //invalidate session
    await writePrisma.userSession.update({
      where: { id: userSession.id },
      data: {
        sessionId: null,
        refreshToken: null,
      },
    });

    throw new UnauthorizedError('Session has expired');
  }

  //TODO keep track of previous refresh token (next steps , might increase overhead)
  const sessionId = userSession.sessionId;
  const newRefreshToken = uuidv4(); //rotate refresh token
  const userId = userSession.userId;
  const userRole = await readPrisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  const session_jwt_payload = {
    sessionId,
    userId,
    userRole,
  };

  await writePrisma.userSession.update({
    where: { userId: userSession.userId },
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
  await writePrisma.userSession.update({
    where: { userId: id },
    data: {
      loginToken: null,
      refreshToken: null,
      sessionId: null,
    },
  });

  return { message: 'Logout Successful' };
};

export const registerWithEmail = async ({
  firstName,
  lastName,
  email,
  password,
}: RegisterParams) => {
  // TODO recheck if location and reportsTo , worksetting ids are passable in this context
  const existsUser = await readPrisma.user.findUnique({
    where: { email },
  });

  if (existsUser) {
    throw new BadRequestError('User already exists');
  }

  const user = await writePrisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      role: UserRole.ADMIN,
      locationId: COMPANY_ID,
    },
  });

  //encrypt password
  const passwordHash = await hashPassword(password);

  await writePrisma.userPassword.create({
    data: {
      userId: user.id,
      password: passwordHash, //TODO change name to passwordHash in schema
    },
  });

  // TODO send account verification email
  // auth features set ups examples:  locking features that requires verification

  const refreshToken = uuidv4();
  const sessionId = uuidv4();
  createUserSession(user.id, sessionId, refreshToken);

  const session_jwt_playload = createUserSessionJwtPayload(
    user.id,
    user.role,
    sessionId,
  );
  const accessToken = jwt.sign(session_jwt_playload, process.env.JWT_SECRET!, {
    expiresIn: ACCESS_TOKEN_EXPIRATION,
  });

  return { accessToken, refreshToken };
};

//TODO refactor code to use these functions
const createUserSessionJwtPayload = (
  userId: number,
  userRole: string,
  sessionId: string,
) => {
  const session_jwt_playload = {
    sessionId,
    userId,
    userRole,
  };

  return session_jwt_playload;
};

const createUserSession = async (
  userId: number,
  sessionId: string,
  refreshToken: string,
) => {
  const refreshTokenExpiresAt = getRefreshTokenExpiration();

  await writePrisma.userSession.create({
    data: {
      sessionId,
      userId,
      loginToken: null,
      refreshToken,
      refreshTokenExpiresAt,
    },
  });
};

export const checkEmailAvailability = async (email: string) => {
  const existingUser = await readPrisma.user.findUnique({
    where: {
      email: email,
    },
  });

  return { data: { available: !existingUser } };
};
