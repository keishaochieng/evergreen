import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

export async function createApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();
  return app;
}

export const uniqueEmail = (prefix: string) =>
  prefix + Date.now() + Math.floor(Math.random() * 1000) + '@evergreen.test';

export async function registerUser(app: INestApplication, role: 'BUYER' | 'VENDOR') {
  const res = await request(app.getHttpServer())
    .post('/auth/register')
    .send({ name: 'E2E ' + role, email: uniqueEmail(role.toLowerCase()), password: 'Password123!', role })
    .expect(201);
  return res.body.token as string;
}
