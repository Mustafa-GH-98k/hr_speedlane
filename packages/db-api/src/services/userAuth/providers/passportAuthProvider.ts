import { Strategy as GoogleStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import passport from 'passport';
import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { readPrisma, writePrisma } from '@/prisma';
import { AuthProvider, UserRole } from '@prisma/client';
import { getRefreshTokenExpiration } from '@/utils/tokenExpiry';
import { v4 as uuidv4 } from 'uuid';
import { ACCESS_TOKEN_EXPIRATION } from '@/constants';
import { NotFoundError } from '@/errorHandlers/apiErrors';
interface HandlePassportAuthCallbackParams {
  providerUserId: string;
  firstName: string;
  lastName: string;
  email: string;
  photo?: string;
  provider: AuthProvider;
}

interface SessionParams {
  userId: number;
  userRole: UserRole;
  sessionId: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

interface UserWithRole {
  id: number;
  role: UserRole;
}

export const passportAuthCallback = async ({
  providerUserId,
  email,
  firstName,
  lastName,
  provider
}: HandlePassportAuthCallbackParams) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('Internal Server Error - Missing JWT_SECRET');
  }

  const sessionId = uuidv4();
  const refreshToken = uuidv4();
  const refreshTokenExpiresAt = getRefreshTokenExpiration();

  // 1. Check if user already linked to provider
  const userProviderAuth = await readPrisma.userAuthMethod.findUnique({
    where: {
      provider_providerUserId: {
        provider,
        providerUserId
      }
    },
    include: {
      user: {
        select: { id: true, role: true }
      }
    }
  });

  if (userProviderAuth) {
    console.log('Provider account linked. Logging in user.');
    return createSessionAndTokens({
      userId: userProviderAuth.user.id,
      userRole: userProviderAuth.user.role,
      sessionId,
      refreshToken,
      refreshTokenExpiresAt
    });
  }

  // 2. Check if user exists by email
  const user = await readPrisma.user.findUnique({
    where: { email }
  });

  if (user) {
    console.log('User found by email. Linking provider.');
    await linkProviderToExistingUser(user, providerUserId, provider);
    return createSessionAndTokens({
      userId: user.id,
      userRole: user.role,
      sessionId,
      refreshToken,
      refreshTokenExpiresAt
    });
  }

  // 3. Register new user and link provider
  console.log('No existing user. Registering and linking provider.');
  const newUser = await registerAndLinkNewUser(
    email,
    firstName,
    lastName,
    providerUserId,
    provider
  );

  return createSessionAndTokens({
    userId: newUser.id,
    userRole: newUser.role,
    sessionId,
    refreshToken,
    refreshTokenExpiresAt
  });
};


//TODO check if need to make a helper file or if it's fine keeping them in the services
// === Session & Token Helpers ===

const createSessionAndTokens = async ({
  userId,
  userRole,
  sessionId,
  refreshToken,
  refreshTokenExpiresAt
}: SessionParams): Promise<{ accessToken: string; refreshToken: string }> => {
  const sessionPayload = {
    sessionId,
    userId,
    userRole
  };

  await writePrisma.userSession.upsert({
    where: { userId },
    update: { refreshToken, refreshTokenExpiresAt, sessionId },
    create: { userId, refreshToken, refreshTokenExpiresAt, sessionId }
  });

  const accessToken = jwt.sign(sessionPayload, process.env.JWT_SECRET!, {
    expiresIn: ACCESS_TOKEN_EXPIRATION
  });

  return { accessToken, refreshToken };
};

// === Provider Link Helper ===

const linkProvider = async (
  userId: number,
  provider: AuthProvider,
  providerUserId: string
) => {
  await writePrisma.userAuthMethod.create({
    data: {
      provider,
      providerUserId,
      user: {
        connect: { id: userId }
      }
    }
  });
};

// === Auth Strategies ===

const linkProviderToExistingUser = async (
  user: UserWithRole,
  providerUserId: string,
  provider: AuthProvider
) => {
  await linkProvider(user.id, provider, providerUserId);
};

const registerAndLinkNewUser = async (
  email: string,
  firstName: string,
  lastName: string,
  providerUserId: string,
  provider: AuthProvider
) => {
  const newUser = await writePrisma.user.create({
    data: {
      email,
      firstName,
      lastName,
      role: UserRole.EMPLOYEE, //! minimal permissions
      locationId: 1 //! default location
    }
  });

  await linkProvider(newUser.id, provider, providerUserId);

  return { id: newUser.id, role: newUser.role };
};
