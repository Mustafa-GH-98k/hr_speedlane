import request from 'supertest';
import { app } from '@/index';
import { writePrisma, readPrisma } from '../src/prisma'; // adjust if needed
import jwt from 'jsonwebtoken';
import { RoleToCookies, Cookies } from './constants';
import {
  getCookies,
  getCookieValue,
  parseCookies,
  normalizeSetCookieHeader,
} from './helper';
import { RoleToUserId } from './constants';

if (!process.env.JWT_SECRET) {
  throw new Error('Internal Server Error - Missing Environment Variable');
}

const adminUserId = RoleToUserId.ADMIN;
let request_cookies: RoleToCookies;

describe('User Auth Controller', () => {
  describe('GET /api/v1/refresh-token', () => {
    let initialRefreshToken: string;
    let initialAccessToken: string;
    let initialAdminCookies: Cookies;

    beforeEach(async () => {
      request_cookies = getCookies();

      initialAdminCookies = request_cookies.adminCookie;

      initialAccessToken = initialAdminCookies.session;
      initialRefreshToken = initialAdminCookies.refreshToken;
    });

    it('should return 200 and set new cookies when refresh token is valid', async () => {
      const res = await request(app)
        .get('/api/v1/refresh-token')
        .set('Cookie', [`${initialAccessToken}`, `${initialRefreshToken}`]);

      const setCookieHeader = res.headers['set-cookie'];

      expect(res.statusCode).toBe(201);

      expect(setCookieHeader).toEqual(
        expect.arrayContaining([
          expect.stringContaining('session='),
          expect.stringContaining('refreshToken='),
        ]),
      );

      const responseRawCookies = normalizeSetCookieHeader(setCookieHeader);
      const responseCookies = parseCookies(responseRawCookies) as Cookies;

      // cookie checks
      expect(responseCookies.refreshToken).not.toBe(initialRefreshToken);
      expect(responseCookies.session).not.toBe(initialAccessToken);

      expect(() =>
        jwt.verify(
          getCookieValue(responseCookies.session),
          process.env.JWT_SECRET!,
        ),
      ).not.toThrow();

      // DB checks
      const userAuth = await readPrisma.userAuth.findUnique({
        where: { userId: adminUserId },
      });

      expect(userAuth?.refreshToken).toBe(
        getCookieValue(responseCookies.refreshToken),
      );
      expect(userAuth?.sessionId).toBeDefined();

      // cleanup
      await writePrisma.userAuth.update({
        where: { userId: adminUserId },
        data: {
          refreshToken: getCookieValue(initialRefreshToken),
        },
      });
    });

    it('should return 401 and invalidate the session when refresh token is invalid', async () => {
      const initialUserAuthRecord = await readPrisma.userAuth.findUnique({
        where: { userId: adminUserId },
        select: { refreshTokenExpiresAt: true , refreshToken: true , sessionId: true}, 
      })
      // expire the token in DB
      await writePrisma.userAuth.update({
        where: { userId: adminUserId },
        data: {
          refreshTokenExpiresAt: new Date(Date.now() - 60 * 1000), // 1 minute ago
        },
      });

      await request(app)
        .get('/api/v1/refresh-token')
        .set('Cookie', [`${initialAccessToken}`, `${initialRefreshToken}`]);

      // DB checks
      const userAuth = await readPrisma.userAuth.findUnique({
        where: { userId: adminUserId },
      });

      expect(userAuth?.refreshToken).toBeNull();
      expect(userAuth?.sessionId).toBeNull();

      //cleanup
      await writePrisma.userAuth.update({
        where: { userId: adminUserId },
        data: {
          refreshTokenExpiresAt: initialUserAuthRecord?.refreshTokenExpiresAt,
          refreshToken: initialUserAuthRecord?.refreshToken,
          sessionId: initialUserAuthRecord?.sessionId
        },
      });
    });
  });
});
