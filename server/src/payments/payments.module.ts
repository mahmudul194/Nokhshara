import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Injectable,
  Module,
  Param,
  Post,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FulfillmentStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import { Request } from 'express';
import { PrismaService } from '../prisma/prisma.module';
import { NotificationsService } from '../notifications/notifications.module';
import type { PaymentGatewayProvider } from './payment-gateway.interface';
import {
  BkashProvider,
  CodProvider,
  NagadProvider,
  PaypalProvider,
  SslcommerzProvider,
  StripeProvider,
} from './providers';

@Injectable()
export class PaymentsService {
  private readonly providers: Map<PaymentMethod, PaymentGatewayProvider>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    stripe: StripeProvider,
    sslcommerz: SslcommerzProvider,
    bkash: BkashProvider,
    nagad: NagadProvider,
    paypal: PaypalProvider,
    cod: CodProvider,
  ) {
    this.providers = new Map<PaymentMethod, PaymentGatewayProvider>([
      [PaymentMethod.stripe, stripe],
      [PaymentMethod.sslcommerz, sslcommerz],
      [PaymentMethod.bkash, bkash],
      [PaymentMethod.nagad, nagad],
      [PaymentMethod.paypal, paypal],
      [PaymentMethod.cod, cod],
    ]);
  }

  getProvider(method: PaymentMethod): PaymentGatewayProvider {
    const provider = this.providers.get(method);
    if (!provider) throw new BadRequestException(`Unsupported payment method: ${method}`);
    return provider;
  }

  async processWebhook(
    gatewayName: string,
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ) {
    const method = gatewayName.toLowerCase() as PaymentMethod;
    const provider = this.getProvider(method);
    const verification = await provider.verifyWebhook(headers, rawBody, body);

    if (!verification.valid || !verification.gatewayTxId || !verification.orderId) {
      throw new BadRequestException('Invalid webhook signature or payload');
    }

    // Idempotency check: unique gateway_tx_id
    const existingTx = await this.prisma.payment.findUnique({
      where: { gatewayTxId: verification.gatewayTxId },
    });
    if (existingTx) {
      return { idempotent: true, paymentId: existingTx.id, status: existingTx.status };
    }

    const order = await this.prisma.order.findUnique({
      where: { id: verification.orderId },
      include: {
        user: { select: { email: true } },
        reservations: { where: { released: false } },
      },
    });
    if (!order) {
      throw new BadRequestException('Order not found');
    }

    // Cross-check amount against DB order total to block tampering
    if (Math.abs(Number(order.grandTotal) - verification.amount) > 0.5) {
      throw new BadRequestException('Payment amount mismatch against order total');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          gateway: method,
          gatewayTxId: verification.gatewayTxId,
          amount: order.grandTotal,
          currency: order.currency,
          status: PaymentStatus.paid,
          rawPayload: verification.rawPayload as object,
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: PaymentStatus.paid },
      });

      await tx.vendorSubOrder.updateMany({
        where: { orderId: order.id },
        data: { fulfillmentStatus: FulfillmentStatus.confirmed },
      });

      // Commit stock deduction from reserved_qty -> stock_qty
      for (const resv of order.reservations) {
        await tx.productVariant.update({
          where: { id: resv.variantId },
          data: {
            stockQty: { decrement: resv.quantity },
            reservedQty: { decrement: resv.quantity },
          },
        });
        await tx.stockReservation.update({
          where: { id: resv.id },
          data: { released: true },
        });
      }

      return payment;
    });

    const recipient = order.user?.email || order.guestEmail;
    if (recipient) {
      await this.notifications.sendOrderConfirmation(
        recipient,
        order.orderNumber,
        `${order.currency} ${Number(order.grandTotal).toLocaleString()}`,
      );
    }

    return { processed: true, paymentId: result.id };
  }
}

@ApiTags('webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post(':gateway')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Signed, idempotent payment gateway webhook listener' })
  handleWebhook(
    @Param('gateway') gateway: string,
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Req() req: RawBodyRequest<Request>,
    @Body() body: Record<string, unknown>,
  ) {
    return this.paymentsService.processWebhook(gateway, headers, req.rawBody, body);
  }
}

@Module({
  controllers: [WebhooksController],
  providers: [
    PaymentsService,
    StripeProvider,
    SslcommerzProvider,
    BkashProvider,
    NagadProvider,
    PaypalProvider,
    CodProvider,
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
