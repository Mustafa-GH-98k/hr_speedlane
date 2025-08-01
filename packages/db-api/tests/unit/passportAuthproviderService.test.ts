import { readPrisma } from '@/prisma';
import { linkProvider } from '@/services/userAuth/providers/helpers';
import { passportAuthCallback } from '@/services/userAuth/providers/passportAuthProvider';
import { AuthProvider } from '@prisma/client';
import { v4 as uuid } from 'uuid';

describe('passportAuthCallback', () => {
  const baseEmail = `employee@test.com`;
  const provider = AuthProvider.GOOGLE;
  const providerUserId = uuid();
  const employeeUserId = 93;

  it('should log in a user already linked to a provider', async () => {
    await linkProvider(employeeUserId, provider, providerUserId);

    const result = await passportAuthCallback({
      provider,
      providerUserId,
      email: baseEmail,
      firstName,
      lastName,
    });

    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();

    //cleanup
    await global.prisma.userAuthMethod.delete({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId,
        },
      },
    });

    await global.prisma.userSession.deleteMany({
      where: {
        userId: employeeUserId,
      },
    });
  });

  it('should link provider if user exists by email', async () => {
    const result = await passportAuthCallback({
      provider,
      providerUserId,
      email: baseEmail,
      firstName,
      lastName,
    });

    const link = await readPrisma.userAuthMethod.findUnique({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId,
        },
      },
    });

    expect(result.accessToken).toBeDefined();
    expect(link).not.toBeNull();
    expect(link?.userId).toBe(employeeUserId);

    //cleanup
    await global.prisma.userAuthMethod.delete({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId,
        },
      },
    });

    await global.prisma.userSession.deleteMany({
      where: {
        userId: employeeUserId,
      },
    });
  });

  const firstName = 'Test';
  const lastName = 'User';
  const newProviderUserId = uuid();
  const newUserbaseEmail = `test@test.com`;

  it('should register and link a new user if no match found', async () => {
    //setup if previous tests failed and didn't cleanup
    //TODO check if best practice

    const result = await passportAuthCallback({
      provider,
      providerUserId: newProviderUserId,
      email: newUserbaseEmail,
      firstName,
      lastName,
    });

    const newUser = await readPrisma.user.findUnique({
      where: { email: newUserbaseEmail },
    });

    const link = await readPrisma.userAuthMethod.findUnique({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId: newProviderUserId,
        },
      },
    });

    expect(result.accessToken).toBeDefined();
    expect(newUser).not.toBeNull();
    expect(link).not.toBeNull();
    expect(link?.userId).toBe(newUser?.id);

    //cleanup
    await global.prisma.userAuthMethod.delete({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId: newProviderUserId,
        },
      },
    });

    await global.prisma.userSession.deleteMany({
      where: {
        userId: newUser?.id,
      },
    });
  });
});
