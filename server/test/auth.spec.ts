import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import { AuthService } from '../src/auth/auth.service';
import { RolesGuard } from '../src/auth/guards/roles.guard';
import { OtpService } from '../src/auth/otp.service';

describe('AuthService & Security Guards', () => {
  let authService: AuthService;
  let prismaMock: {
    user: { findUnique: jest.Mock; findFirst: jest.Mock; create: jest.Mock; update: jest.Mock };
    refreshToken: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    otpCode: { findFirst: jest.Mock; create: jest.Mock; update: jest.Mock };
  };
  let jwtService: JwtService;
  let notificationsMock: { sendOtpEmail: jest.Mock; sendPasswordResetEmail: jest.Mock };

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        create: jest.fn().mockResolvedValue({ id: 'rt-new' }),
        findUnique: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({ count: 2 }),
      },
      otpCode: {
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };
    jwtService = new JwtService({});
    notificationsMock = {
      sendOtpEmail: jest.fn().mockResolvedValue(undefined),
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };
    const otpService = new OtpService(prismaMock as never, notificationsMock as never);
    authService = new AuthService(
      prismaMock as never,
      jwtService,
      otpService,
      notificationsMock as never,
    );
  });

  it('rotates a valid refresh token and revokes the old one', async () => {
    const rawToken = 'valid-raw-refresh-token';
    const tokenHash = authService.hashToken(rawToken);

    prismaMock.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      familyId: 'fam-1',
      tokenHash,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 'u-1', email: 'buyer@rosher.store', role: UserRole.customer, isActive: true },
    });

    const result = await authService.rotateRefreshToken(rawToken, 'Jest', '127.0.0.1');

    expect(prismaMock.refreshToken.update).toHaveBeenCalledWith({
      where: { id: 'rt-1' },
      data: { revokedAt: expect.any(Date) },
    });
    expect(prismaMock.refreshToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'u-1',
          familyId: 'fam-1',
        }),
      }),
    );
    expect(result.tokens.accessToken).toBeTruthy();
    expect(result.tokens.refreshToken).toBeTruthy();
    expect(result.tokens.refreshToken).not.toEqual(rawToken);
  });

  it('detects refresh token reuse and revokes the entire token family', async () => {
    const rawToken = 'replayed-refresh-token';
    const tokenHash = authService.hashToken(rawToken);

    prismaMock.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      familyId: 'fam-compromised',
      tokenHash,
      revokedAt: new Date(Date.now() - 5000),
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 'u-1', email: 'buyer@rosher.store', role: UserRole.customer, isActive: true },
    });

    await expect(authService.rotateRefreshToken(rawToken)).rejects.toThrow(UnauthorizedException);
    expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { familyId: 'fam-compromised', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });

  it('enforces RolesGuard for vendor and admin routes', () => {
    const reflector = new Reflector();
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([UserRole.vendor]);
    const guard = new RolesGuard(reflector);

    const makeCtx = (role: UserRole) =>
      ({
        getHandler: () => jest.fn(),
        getClass: () => jest.fn(),
        switchToHttp: () => ({
          getRequest: () => ({ user: { sub: 'u-1', email: 'a@b.com', role } }),
        }),
      }) as unknown as ExecutionContext;

    expect(guard.canActivate(makeCtx(UserRole.vendor))).toBe(true);
    expect(() => guard.canActivate(makeCtx(UserRole.customer))).toThrow(ForbiddenException);
  });
});
