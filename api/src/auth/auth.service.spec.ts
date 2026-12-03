import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

function setup() {
  const prisma: any = { user: { findUnique: jest.fn(), create: jest.fn() } };
  const jwt: any = { sign: jest.fn(() => 'token123') };
  return { prisma, jwt, service: new AuthService(prisma, jwt) };
}

const details = { name: 'Amina', email: 'amina@evergreen.test', password: 'Password123!', role: 'BUYER' as const };

describe('AuthService', () => {
  it('registers a new user, stores a hashed password and returns a token', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({ id: 1, name: 'Amina', role: 'BUYER' });

    const result = await service.register(details);

    expect(result.token).toBe('token123');
    const stored = prisma.user.create.mock.calls[0][0].data.password;
    expect(stored).not.toBe('Password123!');
  });

  it('refuses an email that is already registered', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    await expect(service.register(details)).rejects.toThrow(ConflictException);
  });

  it('logs in with the right password', async () => {
    const { prisma, service } = setup();
    const hash = await bcrypt.hash('Password123!', 4);
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: 'Amina', role: 'BUYER', password: hash });
    const result = await service.login({ email: details.email, password: 'Password123!' });
    expect(result.user).toEqual({ id: 1, name: 'Amina', role: 'BUYER' });
  });

  it('refuses a wrong password', async () => {
    const { prisma, service } = setup();
    const hash = await bcrypt.hash('Password123!', 4);
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: 'Amina', role: 'BUYER', password: hash });
    await expect(service.login({ email: details.email, password: 'nope' })).rejects.toThrow(UnauthorizedException);
  });
});
