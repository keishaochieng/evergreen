import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp, uniqueEmail } from './helpers';

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers, refuses a duplicate email, then logs in', async () => {
    const body = { name: 'E2E Buyer', email: uniqueEmail('auth'), password: 'Password123!', role: 'BUYER' };

    const registered = await request(app.getHttpServer()).post('/auth/register').send(body).expect(201);
    expect(registered.body.token).toBeDefined();

    await request(app.getHttpServer()).post('/auth/register').send(body).expect(409);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: body.email, password: body.password })
      .expect(201);
    expect(login.body.user.role).toBe('BUYER');
  });

  it('refuses a wrong password with 401', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'buyer@evergreen.test', password: 'wrong-password' })
      .expect(401);
  });

  it('does not let anyone register as ADMIN', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Sneaky', email: uniqueEmail('sneaky'), password: 'Password123!', role: 'ADMIN' })
      .expect(400);
  });
});
