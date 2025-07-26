import request from 'supertest';
import { app } from '@/index';
import { RoleToCookies } from './constants';
import { getCookies, logResponse } from './helper';
import redis from '@/redis';

let request_cookies: RoleToCookies;

describe('Location Controller', () => {
  afterAll(async () => {
    //! temporary fix
    await redis.quit();
  });

  beforeAll(() => {
    request_cookies = getCookies();
  });

  test('GET api/v1/locations should return 200 for authenticated users', async () => {
    const res = await request(app)
      .get('/api/v1/locations')
      .set('Cookie', request_cookies.adminCookie.session);
    logResponse(res);
    expect(res.statusCode).toEqual(200);
  });

  test('GET api/v1/locations should return 401 for unauthenticated users', async () => {
    const res = await request(app).get('/api/v1/locations');

    expect(res.statusCode).toEqual(401);
  });

  test('GET api/v1/locations/count should return count as number for authenticated users', async () => {
    const res = await request(app)
      .get('/api/v1/locations/count')
      .set('Cookie', request_cookies.adminCookie.session);

    expect(res.body.count).not.toBeNaN();
  });
});
