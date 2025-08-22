import { readPrisma, writePrisma } from '@/prisma';
import { AuthProvider, UserRole } from '@prisma/client';
import { getRefreshTokenExpiration } from '@/utils/tokenExpiry';
import { v4 as uuidv4 } from 'uuid';
import { upsertSessionAndTokens, linkProvider, UserWithRole } from './helpers';

interface HandlePassportAuthCallbackParams {
  providerUserId: string;
  firstName: string;
  lastName: string;
  email: string;
  _photoUrl?: string;
  provider: AuthProvider;
}

export const passportAuthCallback = async ({
  providerUserId,
  email,
  firstName,
  lastName,
  provider,
  _photoUrl,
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
        providerUserId,
      },
    },
    include: {
      user: {
        select: { id: true, role: true },
      },
    },
  });

  if (userProviderAuth) {
    console.log('Provider account linked. Logging in user.');
    return upsertSessionAndTokens({
      userId: userProviderAuth.user.id,
      userRole: userProviderAuth.user.role,
      sessionId,
      refreshToken,
      refreshTokenExpiresAt,
    });
  }

  // 2. Check if user exists by email
  const user = await readPrisma.user.findUnique({
    where: { email },
  });

  if (user) {
    console.log('User found by email. Linking provider.');
    await linkProviderToExistingUser(user, providerUserId, provider);
    return upsertSessionAndTokens({
      userId: user.id,
      userRole: user.role,
      sessionId,
      refreshToken,
      refreshTokenExpiresAt,
    });
  }

  // 3. Register new user and link provider
  console.log('No existing user. Registering and linking provider.');
  const newUser = await registerAndLinkNewUser(
    email,
    firstName,
    lastName,
    providerUserId,
    provider,
  );

  return upsertSessionAndTokens({
    userId: newUser.id,
    userRole: newUser.role,
    sessionId,
    refreshToken,
    refreshTokenExpiresAt,
  });
};

// === Auth Strategies ===

const linkProviderToExistingUser = async (
  user: UserWithRole,
  providerUserId: string,
  provider: AuthProvider,
) => {
  await linkProvider(user.id, provider, providerUserId);
};

const registerAndLinkNewUser = async (
  email: string,
  firstName: string,
  lastName: string,
  providerUserId: string,
  provider: AuthProvider,
) => {
  const newUser = await writePrisma.user.create({
    data: {
      email,
      firstName,
      lastName,
      role: UserRole.EMPLOYEE, //! minimal permissions
      locationId: 1, //! default location
    },
  });

  await linkProvider(newUser.id, provider, providerUserId);

  //linking user to company
  await writePrisma.userCompany.create({
    data: {
      userId: newUser.id,
      companyId: 1, //! default company
    },
  });

  return { id: newUser.id, role: newUser.role };
};
