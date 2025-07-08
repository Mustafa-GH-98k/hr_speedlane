import request from 'supertest';
import { app } from '@/index';
import { RoleCookies } from './constants';
import { getCookies } from './helper';

let cookies: RoleCookies;

describe('Location Controller', () => {
  beforeAll(() => {
    cookies = getCookies();
  });

  test('GET api/v1/locations should return 200 for authenticated users', async () => {
    const res = await request(app)
      .get('/api/v1/locations')
      .set('Cookie', cookies.adminCookie.session);
    expect(res.statusCode).toEqual(200);
  });

  test('GET api/v1/locations should return 401 for unauthenticated users', async () => {
    const res = await request(app).get('/api/v1/locations');

    expect(res.statusCode).toEqual(401);
  });

  test('GET api/v1/locations/count should return count as number for authenticated users', async () => {
    const res = await request(app)
      .get('/api/v1/locations/count')
      .set('Cookie', cookies.adminCookie.session);

    expect(res.body.count).not.toBeNaN();
  });
});
