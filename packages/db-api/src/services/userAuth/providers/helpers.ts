import jwt from 'jsonwebtoken';
import { writePrisma } from '@/prisma';
import { AuthProvider, UserRole } from '@prisma/client';
import { ACCESS_TOKEN_EXPIRATION } from '@/constants';


interface SessionParams {
  userId: number;
  userRole: UserRole;
  sessionId: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface UserWithRole {
    id: number;
    role: UserRole;
  }
// === Session & Token Helpers ===

export const createSessionAndTokens = async ({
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
  
  export const linkProvider = async (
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