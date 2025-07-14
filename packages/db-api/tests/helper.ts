import request from 'supertest';
import { generateLoginToken } from '@/services/userAuth/userAuthService';
import { app, resourceManager, server } from '@/index';
import { RoleToUserId } from './constants';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';

export const setupTestEnvironment = async () => {
  const adminCookie = await getAuthCookie(RoleToUserId.ADMIN, app);
  const employeeCookie = await getAuthCookie(RoleToUserId.EMPLOYEE, app);
  const managerCookie = await getAuthCookie(RoleToUserId.MANAGER, app);
  const tempFilePath = path.resolve(__dirname, 'cookies.json');

  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

  await prisma.$connect();
  global.prisma = prisma;

  fs.writeFileSync(
    tempFilePath,
    JSON.stringify({
      adminCookie,
      employeeCookie,
      managerCookie,
    }),
  );
};

export const getCookies = () => {
  const tempFilePath = path.resolve(__dirname, 'cookies.json');
  return JSON.parse(fs.readFileSync(tempFilePath, 'utf8'));
};

export const teardown = async () => {
  await resourceManager.closeAll();
  if (server) {
    server.close((err) => {
      if (err) {
        console.error('Error closing server:', err);
      }
    });
  }

  const prisma = global.prisma;
  await prisma?.$disconnect();
};

export const getAuthCookie = async (
  userId = RoleToUserId.ADMIN,
  serverApp = app,
) => {
  try {
    const token = await generateLoginToken(userId);
    const response = await request(serverApp)
      .post('/api/v1/validate-token')
      .send({ loginToken: token });

    const rawCookies = Array.isArray(response.headers['set-cookie'])
      ? response.headers['set-cookie']
      : [response.headers['set-cookie']];

    const cookies = parseCookies(rawCookies);

    return cookies;
  } catch (error) {
    console.error('Authentication failed:', error);
    throw new Error(`Failed to generate auth cookie for role: ${userId}`);
  }
};

/**
 * Takes an array of raw HTTP response cookies and parses them into a Record<string, string> of cookie names to their values
 */
export const parseCookies = (rawCookies: string[]) => {
  const cookies: Record<string, string> = {};

  rawCookies.forEach((cookieStr) => {
    const [cookiePair] = cookieStr.split(';');
    const [name, _] = cookiePair.split('=');
    cookies[name.trim()] = cookieStr.trim();
  });

  return cookies;
};

/*
Given a full cookie stringi it returns the value of said cookie
*/
export const getCookieValue = (cookieStr: string) => {
  const [cookiePair] = cookieStr.split(';');
  const [_, value] = cookiePair.split('=');

  return value;
};

export const logResponse = (res: request.Response) => {
  console.log('\n\n ---------------RESPONSE :-----------------------');
  console.log({
    status: res.statusCode,
    body: res.body,
    headers: res.headers,
    cookies: res.headers['set-cookie'],
  });
};

/*
  Normalizes the set-cookie header into an array
*/
export const normalizeSetCookieHeader = (
  header: string[] | string | undefined,
): string[] => {
  if (!header) return [];
  return Array.isArray(header) ? header : [header];
};
