import request from 'supertest';
import { app } from '@/index';
import { RoleToCookies } from '../constants';
import { getCookies } from '../helper';
import redis from '@/redis';

let request_cookies: RoleToCookies;

describe('Location Controller', () => {
  afterAll(async () => {
    //FIXME
    //!temporary fix
    await redis.quit();
  });

  beforeAll(() => {
    request_cookies = getCookies();
  });

  test('GET api/v1/locations should return 200 for authenticated users', async () => {
    const res = await request(app)
      .get('/api/v1/locations')
      .set('Cookie', request_cookies.managerCookie.session);
      //FIXME temporarily set to manager as it's the only record that no other test uses
      // relying on static data is unreliable
    expect(res.statusCode).toEqual(200);
  });

  test('GET api/v1/locations should return 401 for unauthenticated users', async () => {
    const res = await request(app).get('/api/v1/locations');

    expect(res.statusCode).toEqual(401);
  });

  test('GET api/v1/locations/count should return count as number for authenticated users', async () => {
    const res = await request(app)
      .get('/api/v1/locations/count')
      .set('Cookie', request_cookies.managerCookie.session);

    expect(res.body.count).not.toBeNaN();
  });
});
