import { writePrisma, readPrisma } from '@/prisma';
import { linkProvider } from '@/services/userAuth/providers/helpers';
import { passportAuthCallback } from '@/services/userAuth/providers/passportAuthProvider';
import { AuthProvider, UserRole } from '@prisma/client';
import { v4 as uuid } from 'uuid';

describe('passportAuthCallback', () => {
  const baseEmail = `admin@test.com`;
  const provider = AuthProvider.GOOGLE;
  const providerUserId = uuid();
  const adminUserId = 91;

 afterEach(async () => {
    await global.prisma.userAuthMethod.deleteMany({
    });
    await global.prisma.userSession.deleteMany({        
    })
  });

  afterAll(async () => {
    await global.prisma.user.delete({
      where: { email: newUserbaseEmail },
    });
  });
  

  it('should log in a user already linked to a provider', async () => {

    await linkProvider(adminUserId, provider, providerUserId);

    const result = await passportAuthCallback({
      provider,
      providerUserId,
      email: baseEmail,
      firstName,
      lastName,
    });

    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();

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
    expect(link?.userId).toBe(adminUserId);
  });

  const firstName = 'Test';
  const lastName = 'User';
  const newProviderUserId = uuid();
  const newUserbaseEmail = `test@test.com`;

  it('should register and link a new user if no match found', async () => {
    //setup if previous tests failed and didn't cleanup
    //TODO check if best practice
    // await global.prisma.userSession.deleteMany({
     
    // }) // can't delete here to solve the foreign constrainer due to not having the none existing user's ID  
    
    // await global.prisma.user.delete({
    //   where: { email: newUserbaseEmail },
    // }); // reason can't delete here is due to foreign constrainer 

    const result = await passportAuthCallback({
      provider,
      providerUserId : newProviderUserId,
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
          providerUserId : newProviderUserId,
        },
      },
    });

    expect(result.accessToken).toBeDefined();
    expect(newUser).not.toBeNull();
    expect(link).not.toBeNull();
    expect(link?.userId).toBe(newUser?.id);
    
  });
});
