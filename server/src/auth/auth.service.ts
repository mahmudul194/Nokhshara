import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.module';
import { NotificationsService } from '../notifications/notifications.module';
import { OtpService } from './otp.service';
import {
  LoginDto,
  RegisterCustomerDto,
  RegisterVendorDto,
  ResetPasswordDto,
} from './dto/auth.dto';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

export interface GoogleProfilePayload {
  providerAccountId: string;
  email?: string;
  emailVerified: boolean;
  fullName: string;
  avatarUrl: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly otpService: OtpService,
    private readonly notifications: NotificationsService,
  ) {}

  hashToken(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }

  async registerCustomer(dto: RegisterCustomerDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    if (dto.phone) {
      const phoneExists = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
      if (phoneExists) {
        throw new ConflictException('An account with this phone number already exists');
      }
    }

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email,
        phone: dto.phone || null,
        passwordHash,
        fullName: dto.fullName.trim(),
        role: UserRole.customer,
        notificationPrefs: {
          orderEmail: true,
          orderSms: true,
          backInStock: true,
          editorialDrops: Boolean(dto.marketingOptIn),
        },
      },
      select: { id: true, email: true, fullName: true, role: true, emailVerified: true },
    });

    await this.otpService.issueOtp(email, 'verify_email', user.id);
    return { user, requiresVerification: true };
  }

  async registerVendor(dto: RegisterVendorDto) {
    const email = dto.email.trim().toLowerCase();
    const slug = dto.slug.trim().toLowerCase();

    const [existingUser, existingSlug] = await Promise.all([
      this.prisma.user.findUnique({ where: { email } }),
      this.prisma.vendor.findUnique({ where: { slug } }),
    ]);

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }
    if (existingSlug) {
      throw new ConflictException('This store URL slug is already taken');
    }

    const passwordHash = await argon2.hash(dto.password);

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          phone: dto.phone.trim(),
          passwordHash,
          fullName: dto.ownerName.trim(),
          role: UserRole.vendor,
        },
      });

      const vendor = await tx.vendor.create({
        data: {
          ownerId: user.id,
          storeName: dto.storeName.trim(),
          slug,
          niche: dto.niche,
          city: dto.city,
          address: dto.businessAddress,
          status: 'pending',
          kycDocs: dto.kycDocPath ? { tradeLicensePath: dto.kycDocPath } : {},
          payoutInfo: {
            method: dto.payoutMethod || 'bank',
            account: dto.payoutAccount || '',
          },
        },
      });

      return { user, vendor };
    });

    await this.otpService.issueOtp(email, 'verify_email', result.user.id);

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        fullName: result.user.fullName,
        role: result.user.role,
      },
      vendor: {
        id: result.vendor.id,
        storeName: result.vendor.storeName,
        slug: result.vendor.slug,
        status: result.vendor.status,
      },
      requiresVerification: true,
    };
  }

  async login(dto: LoginDto, deviceInfo?: string, ipAddress?: string) {
    const identifier = dto.identifier.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: dto.identifier.trim() }],
      },
      include: {
        vendor: { select: { id: true, status: true, storeName: true, slug: true } },
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.issueTokenPair(
      user.id,
      user.email,
      user.role,
      Boolean(dto.rememberMe),
      deviceInfo,
      ipAddress,
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        emailVerified: user.emailVerified,
        avatarUrl: user.avatarUrl,
        preferredCurrency: user.preferredCurrency,
        vendor: user.vendor,
      },
      tokens,
    };
  }

  async issueTokenPair(
    userId: string,
    email: string,
    role: UserRole,
    rememberMe = false,
    deviceInfo?: string,
    ipAddress?: string,
    familyId?: string,
  ): Promise<TokenPair> {
    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, role },
      {
        secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production-32chars',
        expiresIn: 900,
      },
    );

    const days = rememberMe
      ? Number(process.env.JWT_REMEMBER_REFRESH_EXPIRES_DAYS || 30)
      : Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);

    const rawRefresh = randomBytes(48).toString('hex');
    const tokenHash = this.hashToken(rawRefresh);
    const refreshExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        familyId: familyId || randomUUID(),
        tokenHash,
        deviceInfo: deviceInfo?.slice(0, 200),
        ipAddress,
        expiresAt: refreshExpiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: rawRefresh,
      refreshExpiresAt,
    };
  }

  async rotateRefreshToken(rawRefreshToken: string, deviceInfo?: string, ipAddress?: string) {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }

    const tokenHash = this.hashToken(rawRefreshToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, email: true, role: true, isActive: true } } },
    });

    if (!existing) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Reuse detection: if an already-revoked token is replayed, revoke the entire token family
    if (existing.revokedAt) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token reuse detected; session family revoked');
    }

    if (existing.expiresAt.getTime() < Date.now() || !existing.user.isActive) {
      await this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await this.issueTokenPair(
      existing.user.id,
      existing.user.email,
      existing.user.role,
      false,
      deviceInfo,
      ipAddress,
      existing.familyId,
    );

    return {
      user: existing.user,
      tokens,
    };
  }

  async handleGoogleOAuth(profile: GoogleProfilePayload, deviceInfo?: string, ipAddress?: string) {
    if (!profile.email || !profile.emailVerified) {
      throw new UnauthorizedException('Google account must have a verified email');
    }

    const email = profile.email.toLowerCase();
    let oauthAccount = await this.prisma.oAuthAccount.findUnique({
      where: {
        provider_providerAccountId: {
          provider: 'google',
          providerAccountId: profile.providerAccountId,
        },
      },
      include: { user: true },
    });

    let user = oauthAccount?.user ?? null;

    if (!user) {
      user = await this.prisma.user.findUnique({ where: { email } });
      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email,
            fullName: profile.fullName,
            avatarUrl: profile.avatarUrl,
            role: UserRole.customer,
            emailVerified: true,
          },
        });
      } else if (!user.emailVerified) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { emailVerified: true },
        });
      }

      await this.prisma.oAuthAccount.create({
        data: {
          userId: user.id,
          provider: 'google',
          providerAccountId: profile.providerAccountId,
        },
      });
    }

    const tokens = await this.issueTokenPair(user.id, user.email, user.role, true, deviceInfo, ipAddress);
    return { user, tokens };
  }

  async requestPasswordReset(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (user && user.isActive) {
      const rawToken = randomBytes(32).toString('hex');
      const tokenHash = this.hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
      await this.notifications.sendPasswordResetEmail(
        email,
        `${clientUrl}/reset-password?token=${rawToken}`,
      );
    }

    return {
      message: 'If an account exists for that email, a password reset link has been sent.',
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.consumedAt || record.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    const passwordHash = await argon2.hash(dto.newPassword);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { reset: true };
  }

  async logout(rawRefreshToken?: string) {
    if (rawRefreshToken) {
      const tokenHash = this.hashToken(rawRefreshToken);
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { loggedOut: true };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        fullName: true,
        avatarUrl: true,
        role: true,
        preferredCurrency: true,
        preferredSizes: true,
        notificationPrefs: true,
        emailVerified: true,
        phoneVerified: true,
        createdAt: true,
        vendor: {
          select: { id: true, storeName: true, slug: true, status: true },
        },
      },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }
}
