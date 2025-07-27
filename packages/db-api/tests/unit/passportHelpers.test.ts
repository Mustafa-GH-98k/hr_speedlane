import { createSessionAndTokens, linkProvider } from "@/services/userAuth/providers/helpers";
import { getRefreshTokenExpiration } from "@/utils/tokenExpiry";
import { AuthProvider, UserRole } from "@prisma/client";
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { readPrisma } from "@/prisma";


describe('Passport Helper Functions', () => {
    const adminUserId = 91;
    const adminUserRole = UserRole.ADMIN;

    describe('createSessionAndTokens', () => {
        const sessionId = uuidv4();
        const refreshToken = uuidv4();
        const refreshTokenExpiresAt = getRefreshTokenExpiration();

        it('should create session and tokens', async () => {
     

            const { accessToken, refreshToken: returnedRefreshToken } = await createSessionAndTokens({
                userId: adminUserId,
                userRole: adminUserRole,
                sessionId,
                refreshToken,
                refreshTokenExpiresAt,
              });
        
              expect(accessToken).toBeDefined();
              expect(returnedRefreshToken).toBe(refreshToken);

              const decoded = jwt.verify(accessToken, process.env.JWT_SECRET!);
      expect(decoded).toMatchObject({
        userId: adminUserId,
        userRole: adminUserRole,
        sessionId,
      });
            
      const session = await readPrisma.userSession.findUnique({
        where: { userId: adminUserId },
      });

      expect(session).not.toBeNull();
      expect(session?.refreshToken).toBe(refreshToken);
      expect(session?.sessionId).toBe(sessionId);

      //cleanup 
      await global.prisma.userSession.delete({
        where: { userId: adminUserId },
      });
        })
    })

    describe('linkProvider', () => {
        const provider = AuthProvider.GOOGLE;
        const providerUserId = uuidv4();

        it('should link provider to the user in DB', async () => {
          await linkProvider(adminUserId, provider, providerUserId);
    
          const authMethod = await readPrisma.userAuthMethod.findFirst({
            where: { userId: adminUserId, provider, providerUserId },
          });
    
          expect(authMethod).not.toBeNull();
          expect(authMethod?.provider).toBe(provider);
          expect(authMethod?.providerUserId).toBe(providerUserId);

          //cleanup
          await global.prisma.userAuthMethod.deleteMany({
            where: { userId: adminUserId },
          });
        });
    });
});