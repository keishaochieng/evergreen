import { ForbiddenException } from '@nestjs/common';
import { RolesGuard } from './roles.guard';

function context(role?: string) {
  return {
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
  } as any;
}

describe('RolesGuard', () => {
  const reflector: any = { getAllAndOverride: jest.fn() };
  const guard = new RolesGuard(reflector);

  it('lets in a user with the right role', () => {
    reflector.getAllAndOverride.mockReturnValue(['VENDOR']);
    expect(guard.canActivate(context('VENDOR'))).toBe(true);
  });

  it('blocks a user with the wrong role', () => {
    reflector.getAllAndOverride.mockReturnValue(['VENDOR']);
    expect(() => guard.canActivate(context('BUYER'))).toThrow(ForbiddenException);
  });

  it('allows any route that asks for no role', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    expect(guard.canActivate(context('BUYER'))).toBe(true);
  });
});
