import request from 'supertest';
import { generateToken } from '@/services/userAuth/userAuthService';
import { app, resourceManager, server } from '@/index';
import { RoleToUserId } from './constants';
import path from 'path';
import fs from 'fs';

export const setupTestEnvironment = async () => {
  const adminCookie = await getAuthCookie(RoleToUserId.ADMIN, app);
  const employeeCookie = await getAuthCookie(RoleToUserId.EMPLOYEE, app);
  const managerCookie = await getAuthCookie(RoleToUserId.MANAGER, app);
  const tempFilePath = path.resolve(__dirname, 'cookies.json');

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
};

const getAuthCookie = async (userId = RoleToUserId.ADMIN, serverApp = app) => {
  try {
    const token = await generateToken(userId);
    const response = await request(serverApp)
      .post('/api/v1/validate-token')
      .send({ loginToken: token });

    // Return the full cookie
    return response.headers['set-cookie'][0];
  } catch (error) {
    console.error('Authentication failed:', error);
    throw new Error(`Failed to generate auth cookie for role: ${userId}`);
  }
};
