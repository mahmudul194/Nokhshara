import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { createHash, randomInt } from 'crypto';
import { PrismaService } from '../prisma/prisma.module';
import { NotificationsService } from '../notifications/notifications.module';

@Injectable()
export class OtpService {
  private readonly OTP_EXPIRY_MINUTES = 10;
  private readonly RESEND_COOLDOWN_SECONDS = 60;
  private readonly MAX_ATTEMPTS = 5;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  hashCode(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  async issueOtp(target: string, purpose: string, userId?: string): Promise<{ cooldownSeconds: number }> {
    const recent = await this.prisma.otpCode.findFirst({
      where: { target, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (recent) {
      const elapsedSeconds = (Date.now() - recent.createdAt.getTime()) / 1000;
      if (elapsedSeconds < this.RESEND_COOLDOWN_SECONDS) {
        const remaining = Math.ceil(this.RESEND_COOLDOWN_SECONDS - elapsedSeconds);
        throw new HttpException(
          `Please wait ${remaining} seconds before requesting a new code`,
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const code = String(randomInt(100000, 999999));
    const codeHash = this.hashCode(code);
    const expiresAt = new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000);

    await this.prisma.otpCode.create({
      data: {
        userId,
        target,
        purpose,
        codeHash,
        expiresAt,
      },
    });

    if (target.includes('@')) {
      await this.notifications.sendOtpEmail(target, code, purpose);
    }

    return { cooldownSeconds: this.RESEND_COOLDOWN_SECONDS };
  }

  async verifyOtp(target: string, code: string, purpose: string): Promise<{ userId: string | null }> {
    const record = await this.prisma.otpCode.findFirst({
      where: { target, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new BadRequestException('No active verification code found');
    }

    if (record.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Verification code has expired');
    }

    if (record.attempts >= this.MAX_ATTEMPTS) {
      throw new HttpException('Maximum verification attempts exceeded', HttpStatus.TOO_MANY_REQUESTS);
    }

    const incomingHash = this.hashCode(code);
    if (incomingHash !== record.codeHash) {
      await this.prisma.otpCode.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid verification code');
    }

    await this.prisma.otpCode.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });

    if (record.userId && purpose === 'verify_email') {
      await this.prisma.user.update({
        where: { id: record.userId },
        data: { emailVerified: true },
      });
    } else if (record.userId && purpose === 'verify_phone') {
      await this.prisma.user.update({
        where: { id: record.userId },
        data: { phoneVerified: true },
      });
    }

    return { userId: record.userId };
  }
}
