import {
  BadRequestException,
  Body,
  Controller,
  Injectable,
  Logger,
  Module,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CouponType,
  EscrowStatus,
  FulfillmentStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';
import { PaymentsModule, PaymentsService } from '../payments/payments.module';
import { OptionalJwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { NotificationsService } from '../notifications/notifications.module';

class CheckoutItemDto {
  @IsString()
  variantId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

class ShippingAddressDto {
  @IsString()
  recipient!: string;

  @IsString()
  phone!: string;

  @IsString()
  city!: string;

  @IsString()
  area!: string;

  @IsString()
  street!: string;

  @IsString()
  postal!: string;
}

export class CreateCheckoutSessionDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CheckoutItemDto)
  items!: CheckoutItemDto[];

  @IsObject()
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress!: ShippingAddressDto;

  @IsOptional()
  @IsEmail()
  guestEmail?: string;

  @IsString()
  deliveryTier!: string;

  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsOptional()
  @IsString()
  couponCode?: string;
}

interface LockedVariantRow {
  id: string;
  stock_qty: number;
  reserved_qty: number;
}

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
    private readonly notifications: NotificationsService,
  ) {}

  async createSession(dto: CreateCheckoutSessionDto, user?: AuthUser) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Cart cannot be empty');
    }
    if (!user && !dto.guestEmail) {
      throw new BadRequestException('Guest email is required for guest checkout');
    }

    const gatewaySettings = await this.prisma.platformSetting.findUnique({
      where: { key: 'gateways' },
    });
    const commerceSettings = await this.prisma.platformSetting.findUnique({
      where: { key: 'commerce' },
    });

    const gwConfig = (gatewaySettings?.value as Record<string, unknown>) || {};
    const commConfig = (commerceSettings?.value as Record<string, number>) || {};
    const defaultCommissionPct = Number(commConfig.defaultCommissionPct ?? 10);
    const freeThreshold = Number(commConfig.freeShippingThreshold ?? 3500);

    // Verify gateway is enabled
    if (dto.paymentMethod !== PaymentMethod.cod && gwConfig[dto.paymentMethod] === false) {
      throw new BadRequestException(`Payment method ${dto.paymentMethod} is currently disabled`);
    }

    const variantIds = dto.items.map((i) => i.variantId);
    const reservationExpiry = new Date(Date.now() + 15 * 60 * 1000);

    const createdOrder = await this.prisma.$transaction(async (tx) => {
      // Lock target variant rows atomically via SELECT ... FOR UPDATE
      const lockedRows = await tx.$queryRaw<LockedVariantRow[]>`
        SELECT id, stock_qty, reserved_qty
        FROM product_variants
        WHERE id = ANY(${variantIds}::text[])
        FOR UPDATE
      `;

      const lockedMap = new Map(lockedRows.map((r) => [r.id, r]));

      const variants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: {
          product: {
            include: {
              vendor: true,
              images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            },
          },
        },
      });
      const variantMap = new Map(variants.map((v) => [v.id, v]));

      for (const reqItem of dto.items) {
        const locked = lockedMap.get(reqItem.variantId);
        const full = variantMap.get(reqItem.variantId);
        if (!locked || !full) {
          throw new BadRequestException(`Variant ${reqItem.variantId} not found`);
        }
        const available = locked.stock_qty - locked.reserved_qty;
        if (available < reqItem.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${full.product.title} (${full.colorName} / ${full.sizeLabel})`,
          );
        }
      }

      // Group by vendor for sub-order splitting
      const byVendor = new Map<
        string,
        Array<{
          variant: (typeof variants)[0];
          qty: number;
          unitPrice: number;
        }>
      >();

      let subtotal = 0;
      for (const reqItem of dto.items) {
        const variant = variantMap.get(reqItem.variantId)!;
        const unitPrice = Number(variant.salePrice ?? variant.price);
        subtotal += unitPrice * reqItem.quantity;

        const list = byVendor.get(variant.product.vendorId) || [];
        list.push({ variant, qty: reqItem.quantity, unitPrice });
        byVendor.set(variant.product.vendorId, list);
      }

      let discountTotal = 0;
      if (dto.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: dto.couponCode.trim().toUpperCase() },
        });
        if (
          coupon &&
          coupon.isActive &&
          coupon.expiresAt.getTime() > Date.now() &&
          coupon.usedCount < coupon.usageLimit &&
          subtotal >= Number(coupon.minSpend)
        ) {
          discountTotal =
            coupon.type === CouponType.percentage
              ? Math.round((subtotal * Number(coupon.value)) / 100)
              : Math.min(subtotal, Number(coupon.value));
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      let shippingTotal = 0;
      if (dto.deliveryTier === 'express') {
        shippingTotal = 180;
      } else if (dto.deliveryTier === 'standard') {
        shippingTotal = subtotal >= freeThreshold ? 0 : 100;
      }

      const codConfig = (gwConfig.cod as Record<string, unknown>) || {};
      const codCap = Number(codConfig.maxOrderCap ?? 15000);
      const codFee = dto.paymentMethod === PaymentMethod.cod ? Number(codConfig.handlingFee ?? 60) : 0;

      const grandTotal = Math.max(0, subtotal - discountTotal + shippingTotal + codFee);
      if (dto.paymentMethod === PaymentMethod.cod && grandTotal > codCap) {
        throw new BadRequestException(`Cash on Delivery is capped at BDT ${codCap}`);
      }

      const orderNumber = `RSH-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.sub ?? null,
          guestEmail: user?.email ?? dto.guestEmail ?? null,
          guestPhone: dto.shippingAddress.phone,
          shippingSnapshot: dto.shippingAddress as unknown as Prisma.InputJsonValue,
          deliveryTier: dto.deliveryTier,
          subtotal,
          discountTotal,
          shippingTotal: shippingTotal + codFee,
          grandTotal,
          paymentMethod: dto.paymentMethod,
          paymentStatus: PaymentStatus.pending,
          couponCode: dto.couponCode?.trim().toUpperCase() || null,
        },
      });

      // Create split VendorSubOrders & OrderItems
      for (const [vendorId, vendorItems] of byVendor.entries()) {
        const vendor = vendorItems[0].variant.product.vendor;
        const subTotal = vendorItems.reduce((s, it) => s + it.unitPrice * it.qty, 0);
        const commPct = Number(vendor.commissionPct ?? defaultCommissionPct);
        const commissionAmount = Number(((subTotal * commPct) / 100).toFixed(2));
        const vendorNet = Number((subTotal - commissionAmount).toFixed(2));

        await tx.vendorSubOrder.create({
          data: {
            orderId: order.id,
            vendorId,
            subTotal,
            commissionAmount,
            vendorNet,
            escrowStatus: EscrowStatus.held,
            fulfillmentStatus:
              dto.paymentMethod === PaymentMethod.cod
                ? FulfillmentStatus.confirmed
                : FulfillmentStatus.placed,
            items: {
              create: vendorItems.map((it) => ({
                variantId: it.variant.id,
                titleSnapshot: it.variant.product.title,
                skuSnapshot: it.variant.sku,
                size: it.variant.sizeLabel,
                color: it.variant.colorName,
                imageSnapshot: it.variant.product.images[0]?.url || null,
                qty: it.qty,
                unitPrice: it.unitPrice,
              })),
            },
          },
        });
      }

      // Reserve stock for 15 minutes (or deduct immediately for COD)
      for (const reqItem of dto.items) {
        if (dto.paymentMethod === PaymentMethod.cod) {
          await tx.productVariant.update({
            where: { id: reqItem.variantId },
            data: { stockQty: { decrement: reqItem.quantity } },
          });
        } else {
          await tx.productVariant.update({
            where: { id: reqItem.variantId },
            data: { reservedQty: { increment: reqItem.quantity } },
          });
          await tx.stockReservation.create({
            data: {
              orderId: order.id,
              variantId: reqItem.variantId,
              quantity: reqItem.quantity,
              expiresAt: reservationExpiry,
            },
          });
        }
      }

      // Clear DB cart if logged in
      if (user) {
        const cart = await tx.cart.findUnique({ where: { userId: user.sub } });
        if (cart) {
          await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        }
      }

      return order;
    });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const provider = this.paymentsService.getProvider(dto.paymentMethod);
    const session = await provider.createSession({
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      amount: Number(createdOrder.grandTotal),
      currency: createdOrder.currency,
      customerEmail: user?.email || dto.guestEmail || '',
      successUrl: `${clientUrl}/checkout/success`,
      cancelUrl: `${clientUrl}/checkout`,
    });

    if (dto.paymentMethod === PaymentMethod.cod && (user?.email || dto.guestEmail)) {
      await this.notifications.sendOrderConfirmation(
        user?.email || dto.guestEmail!,
        createdOrder.orderNumber,
        `BDT ${Number(createdOrder.grandTotal).toLocaleString()}`,
      );
    }

    return {
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      grandTotal: createdOrder.grandTotal,
      session,
    };
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async releaseExpiredReservations(): Promise<void> {
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('[PROJECT_REF]')) {
      return;
    }

    const expired = await this.prisma.stockReservation.findMany({
      where: { released: false, expiresAt: { lt: new Date() } },
    });

    if (expired.length === 0) return;

    await this.prisma.$transaction(async (tx) => {
      for (const resv of expired) {
        await tx.productVariant.update({
          where: { id: resv.variantId },
          data: { reservedQty: { decrement: resv.quantity } },
        });
        await tx.stockReservation.update({
          where: { id: resv.id },
          data: { released: true },
        });
      }
    });

    this.logger.log(`Released ${expired.length} expired stock reservations`);
  }
}

@ApiTags('checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post('create-session')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Validate cart, lock variant stock for 15 min, split sub-orders, and initiate payment' })
  createSession(@Body() dto: CreateCheckoutSessionDto, @CurrentUser() user?: AuthUser) {
    return this.checkoutService.createSession(dto, user);
  }
}

@Module({
  imports: [PaymentsModule],
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
