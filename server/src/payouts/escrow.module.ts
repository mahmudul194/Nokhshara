import { Injectable, Logger, Module } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EscrowStatus, FulfillmentStatus, PayoutStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';

@Injectable()
export class EscrowService {
  private readonly logger = new Logger(EscrowService.name);

  constructor(private readonly prisma: PrismaService) {}

  calculateSplit(subTotal: number, commissionPct: number): { commissionAmount: number; vendorNet: number } {
    const commissionAmount = Number(((subTotal * commissionPct) / 100).toFixed(2));
    const vendorNet = Number((subTotal - commissionAmount).toFixed(2));
    return { commissionAmount, vendorNet };
  }

  async getVendorBalances(vendorId: string) {
    const [releasedAgg, heldAgg, paidAgg, requestedAgg] = await Promise.all([
      this.prisma.vendorSubOrder.aggregate({
        where: { vendorId, escrowStatus: EscrowStatus.released },
        _sum: { vendorNet: true },
      }),
      this.prisma.vendorSubOrder.aggregate({
        where: {
          vendorId,
          escrowStatus: EscrowStatus.held,
          fulfillmentStatus: { notIn: [FulfillmentStatus.cancelled, FulfillmentStatus.returned] },
        },
        _sum: { vendorNet: true },
      }),
      this.prisma.vendorPayout.aggregate({
        where: { vendorId, status: PayoutStatus.paid },
        _sum: { amount: true },
      }),
      this.prisma.vendorPayout.aggregate({
        where: { vendorId, status: PayoutStatus.requested },
        _sum: { amount: true },
      }),
    ]);

    const totalReleased = Number(releasedAgg._sum.vendorNet ?? 0);
    const pendingEscrow = Number(heldAgg._sum.vendorNet ?? 0);
    const totalWithdrawn = Number(paidAgg._sum.amount ?? 0);
    const pendingWithdrawals = Number(requestedAgg._sum.amount ?? 0);
    const availableForPayout = Math.max(0, totalReleased - totalWithdrawn - pendingWithdrawals);

    return {
      availableForPayout,
      pendingEscrow,
      totalWithdrawn,
      pendingWithdrawals,
    };
  }

  private escrowRunning = false;

  @Cron(CronExpression.EVERY_HOUR)
  async releaseMaturedEscrow(): Promise<void> {
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('[PROJECT_REF]')) {
      return;
    }
    if (this.escrowRunning) return;
    this.escrowRunning = true;

    try {
      const result = await this.prisma.vendorSubOrder.updateMany({
        where: {
          fulfillmentStatus: FulfillmentStatus.delivered,
          escrowStatus: EscrowStatus.held,
          escrowReleaseAt: { lte: new Date() },
        },
        data: { escrowStatus: EscrowStatus.released },
      });

      if (result.count > 0) {
        this.logger.log(`Released escrow on ${result.count} matured sub-orders`);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'P1001' || code === 'P1002' || code === 'P1008' || code === 'P1017' || code === 'P2024') {
        this.logger.warn(`Escrow release skipped: database temporarily unreachable (${code}). Will retry next hour.`);
        return;
      }
      this.logger.error(`Escrow release failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      this.escrowRunning = false;
    }
  }
}

@Module({
  providers: [EscrowService],
  exports: [EscrowService],
})
export class EscrowModule {}
