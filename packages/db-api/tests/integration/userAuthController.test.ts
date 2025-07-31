import request from 'supertest';
import { app } from '@/index';
import { writePrisma, readPrisma, jobsPrisma } from '@/prisma'; // adjust if needed
import jwt from 'jsonwebtoken';
import { RoleToCookies, Cookies } from '../constants';
import {
  getCookies,
  getCookieValue,
  parseCookies,
  normalizeSetCookieHeader,
} from '../helper';
import { RoleToUserId } from '../constants';
import redis from '@/redis';
import { comparePassword } from '@/helpers';

if (!process.env.JWT_SECRET) {
  throw new Error('Internal Server Error - Missing Environment Variable');
}

const adminUserId = RoleToUserId.ADMIN;
let request_cookies: RoleToCookies;

describe('User Auth Controller', () => {
  beforeAll(async () => {
    await redis.flushdb();
    await global.prisma.job.deleteMany({});
  });

  afterAll(async () => {
    await redis.quit();
  });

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
      const userSession = await readPrisma.userSession.findUnique({
        where: { userId: adminUserId },
      });

      expect(userSession?.refreshToken).toBe(
        getCookieValue(responseCookies.refreshToken),
      );
      expect(userSession?.sessionId).toBeDefined();

      // cleanup
      await writePrisma.userSession.update({
        where: { userId: adminUserId },
        data: {
          refreshToken: getCookieValue(initialRefreshToken),
        },
      });
    });

    it('should return 401 and invalidate the session when refresh token is invalid', async () => {
      const initialUserSessionRecord = await readPrisma.userSession.findUnique({
        where: { userId: adminUserId },
        select: {
          refreshTokenExpiresAt: true,
          refreshToken: true,
          sessionId: true,
        },
      });
      // expire the token in DB
      await writePrisma.userSession.update({
        where: { userId: adminUserId },
        data: {
          refreshTokenExpiresAt: new Date(Date.now() - 60 * 1000), // 1 minute ago
        },
      });

      await request(app)
        .get('/api/v1/refresh-token')
        .set('Cookie', [`${initialAccessToken}`, `${initialRefreshToken}`]);

      // DB checks
      const userSession = await readPrisma.userSession.findUnique({
        where: { userId: adminUserId },
      });

      expect(userSession?.refreshToken).toBeNull();
      expect(userSession?.sessionId).toBeNull();

      //cleanup
      await writePrisma.userSession.update({
        where: { userId: adminUserId },
        data: {
          refreshTokenExpiresAt:
            initialUserSessionRecord?.refreshTokenExpiresAt,
          refreshToken: initialUserSessionRecord?.refreshToken,
          sessionId: initialUserSessionRecord?.sessionId,
        },
      });
    });
  });

  describe('POST /api/v1/login', () => {
    const adminEmail = 'manager@test.com';
    const adminPassword = 'password123';
    const wrongPassword = 'WrongPass456!';
    const cacheKey = `login-attempt:email:manager@test.com`;

    // successful login  + creation of jobs
    it('should login successfully and set redis key and create job', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({ email: adminEmail, password: adminPassword });

      expect(res.status).toBe(201);

      const redisValue = await redis.get(cacheKey);
      expect(redisValue).toBe('1');

      const jobs = await jobsPrisma.job.findMany({
        where: { email: adminEmail },
      });
      expect(jobs.length).toBe(1);
      expect(jobs[0].type).toBe('SEND_LOGIN_EMAIL');
      expect(jobs[0].payload).toHaveProperty('token');

      // cleanup
      await redis.del(cacheKey);
      await global.prisma.job.deleteMany({});
    });

    // rate limiting
    it('should rate limit login attempts', async () => {
      await redis.set(cacheKey, '1');

      const res = await request(app)
        .post('/api/v1/login')
        .send({ email: adminEmail, password: adminPassword });

      expect(res.status).toBe(429);

      // cleanup
      await redis.del(cacheKey);
    });

    // failed login
    it('should return 401 for invalid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({ email: adminEmail, password: wrongPassword });

      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/v1/register', () => {
    const newEmail = 'newemailtest@test.com';
    const newStrongPassword = 'dEf123!@#';
    const passwordMissingUppercaseAndSpecial = 'password123';
    const newFirstName = 'John';
    const newLastName = 'Doe';
  
    it('should return 201 and register successfully', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({ email: newEmail, password: newStrongPassword , firstName: newFirstName, lastName: newLastName});
        const setCookieHeader = res.headers['set-cookie'];
          
        expect(res.status).toBe(201);
        // db checks
        const newUser = await readPrisma.user.findUnique({
          where: { email: newEmail },
          include: {
            userPassword: true
          }
        });
  
        expect(newUser).toBeDefined();
        expect(newUser?.email).toBe(newEmail);
        expect(newUser?.firstName).toBe(newFirstName);
        expect(newUser?.lastName).toBe(newLastName);
  
        const newUserPassword = newUser?.userPassword?.password;
  
        expect(newUserPassword).toBeDefined();
        expect(async () =>
          await comparePassword(newStrongPassword, newUserPassword?? '')
        ).not.toThrow();
  
        expect(newUser?.firstName).toBe(newFirstName);
        expect(newUser?.lastName).toBe(newLastName);
  
        // cookies check
        expect(setCookieHeader).toEqual(
          expect.arrayContaining([
            expect.stringContaining('session='),
            expect.stringContaining('refreshToken='),
          ]),
        );
  
        const responseRawCookies = normalizeSetCookieHeader(setCookieHeader);
        const responseCookies = parseCookies(responseRawCookies) as Cookies;
  
        //access token
        expect(responseCookies.session).toBeDefined();
  
        expect(() =>
          jwt.verify(
            getCookieValue(responseCookies.session),
            process.env.JWT_SECRET!,
          ),
        ).not.toThrow();
  
        // session + refresh token
        expect(responseCookies.refreshToken).toBeDefined();
  
        //session db checks
        const userSession = await readPrisma.userSession.findUnique({
          where: { userId: newUser?.id },
        });
  
        expect(userSession?.refreshToken).toBe(
          getCookieValue(responseCookies.refreshToken),
        );
        expect(userSession?.refreshTokenExpiresAt).toBeDefined();
        expect(userSession?.sessionId).toBeDefined();
  
        // cleanup
        await global.prisma.userSession.delete({
          where: { userId: newUser?.id },
        });
        await global.prisma.userPassword.delete({
          where: { userId: newUser?.id },
        })
        await global.prisma.user.delete({
          where: { id: newUser?.id },
        });
  
    });
  
    it('should retunr 400 and say the password is weak', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({ email: newEmail, password: passwordMissingUppercaseAndSpecial , firstName: newFirstName, lastName: newLastName});
        expect(res.status).toBe(400);
        
        expect(res.body.message).toEqual(
          expect.arrayContaining([
            'password must contain at least one uppercase letter',
            'password must contain at least one special character'
          ])
        );
    })
  });
  
});
