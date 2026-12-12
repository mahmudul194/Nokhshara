import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CouponType,
  FitType,
  FulfillmentStatus,
  PayoutStatus,
  ProductStatus,
  ReturnRequestType,
  ReturnStatus,
  UserRole,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { EscrowModule, EscrowService } from '../payouts/escrow.module';
import { PdfModule, PdfService } from '../orders/pdf.module';
import { NotificationsService } from '../notifications/notifications.module';
import { OtpService } from '../auth/otp.service';
import { AuthModule } from '../auth/auth.module';

class VariantInputDto {
  @IsString()
  sku!: string;

  @IsString()
  colorName!: string;

  @IsString()
  colorHex!: string;

  @IsString()
  sizeLabel!: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsNumber()
  salePrice?: number | null;

  @IsInt()
  @Min(0)
  stockQty!: number;

  @IsOptional()
  @IsInt()
  weightGrams?: number;
}

class ImageInputDto {
  @IsOptional()
  @IsString()
  colorName?: string | null;

  @IsString()
  url!: string;

  @IsInt()
  sortOrder!: number;
}

class UpsertVendorProductDto {
  @IsString()
  title!: string;

  @IsString()
  slug!: string;

  @IsString()
  categoryId!: string;

  @IsOptional()
  @IsString()
  sizeChartId?: string;

  @IsOptional()
  @IsString()
  brandLine?: string;

  @IsOptional()
  @IsString()
  shortDesc?: string;

  @IsString()
  description!: string;

  @IsString()
  gender!: string;

  @IsOptional()
  @IsString()
  fabricSpec?: string;

  @IsOptional()
  @IsInt()
  gsmWeight?: number;

  @IsOptional()
  @IsString()
  careNotes?: string;

  @IsEnum(FitType)
  fitType!: FitType;

  @IsNumber()
  @Min(0)
  basePrice!: number;

  @IsEnum(ProductStatus)
  status!: ProductStatus;

  @IsOptional()
  @IsString()
  seoTitle?: string;

  @IsOptional()
  @IsString()
  seoDescription?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImageInputDto)
  images!: ImageInputDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantInputDto)
  variants!: VariantInputDto[];
}

class ShipSubOrderDto {
  @IsString()
  courierName!: string;

  @IsString()
  trackingNo!: string;
}

class RequestPayoutDto {
  @IsNumber()
  @Min(100)
  amount!: number;

  @IsString()
  method!: string;

  @IsString()
  target!: string;

  @IsOptional()
  @IsString()
  otpCode?: string;
}

class CreateVendorCouponDto {
  @IsString()
  code!: string;

  @IsEnum(CouponType)
  type!: CouponType;

  @IsNumber()
  @Min(1)
  value!: number;

  @IsNumber()
  @Min(0)
  minSpend!: number;

  @IsInt()
  @Min(1)
  usageLimit!: number;

  @IsString()
  expiresAt!: string;
}

@Injectable()
export class VendorPortalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly escrowService: EscrowService,
    private readonly pdfService: PdfService,
    private readonly notifications: NotificationsService,
    private readonly otpService: OtpService,
  ) {}

  async requireVendorId(userId: string): Promise<string> {
    const vendor = await this.prisma.vendor.findUnique({ where: { ownerId: userId } });
    if (!vendor) throw new ForbiddenException('Vendor profile not found');
    return vendor.id;
  }

  async getOverview(userId: string) {
    const vendorId = await this.requireVendorId(userId);
    const [subOrders, lowStockVariants, products, pendingReturns] = await Promise.all([
      this.prisma.vendorSubOrder.findMany({
        where: { vendorId },
        include: { items: true, order: { select: { orderNumber: true, createdAt: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.productVariant.findMany({
        where: { product: { vendorId }, stockQty: { lte: 5 } },
        include: { product: { select: { title: true, slug: true } } },
        take: 10,
      }),
      this.prisma.product.findMany({
        where: { vendorId },
        orderBy: { salesCount: 'desc' },
        take: 5,
        include: { images: { take: 1 } },
      }),
      this.prisma.returnExchange.findMany({
        where: { subOrder: { vendorId }, status: ReturnStatus.pending },
        include: { orderItem: true, subOrder: { include: { order: { select: { orderNumber: true } } } } },
      }),
    ]);

    const grossSales = subOrders.reduce((s, o) => s + Number(o.subTotal), 0);
    const netEarnings = subOrders.reduce((s, o) => s + Number(o.vendorNet), 0);
    const fulfillableStatuses: FulfillmentStatus[] = [
      FulfillmentStatus.placed,
      FulfillmentStatus.confirmed,
      FulfillmentStatus.packing,
    ];
    const ordersToFulfill = subOrders.filter((o) =>
      fulfillableStatuses.includes(o.fulfillmentStatus),
    );

    const chartMap = new Map<string, number>();
    for (const o of subOrders) {
      const day = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      chartMap.set(day, (chartMap.get(day) || 0) + Number(o.subTotal));
    }

    return {
      kpis: {
        grossSales,
        netEarnings,
        ordersToFulfill: ordersToFulfill.length,
        lowStockCount: lowStockVariants.length,
      },
      chart: Array.from(chartMap.entries()).map(([label, value]) => ({ label, value })),
      topProducts: products,
      lowStockVariants,
      urgentOrders: ordersToFulfill.slice(0, 6),
      pendingReturns,
    };
  }

  async listProducts(userId: string, status?: string, q?: string) {
    const vendorId = await this.requireVendorId(userId);
    return this.prisma.product.findMany({
      where: {
        vendorId,
        ...(status && status !== 'all' ? { status: status as ProductStatus } : {}),
        ...(q ? { title: { contains: q, mode: 'insensitive' } } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        variants: true,
      },
    });
  }

  async createProduct(userId: string, dto: UpsertVendorProductDto) {
    const vendorId = await this.requireVendorId(userId);
    return this.prisma.product.create({
      data: {
        vendorId,
        categoryId: dto.categoryId,
        sizeChartId: dto.sizeChartId || null,
        title: dto.title.trim(),
        slug: dto.slug.trim().toLowerCase(),
        brandLine: dto.brandLine,
        shortDesc: dto.shortDesc,
        description: dto.description,
        gender: dto.gender,
        fabricSpec: dto.fabricSpec,
        gsmWeight: dto.gsmWeight,
        careNotes: dto.careNotes,
        fitType: dto.fitType,
        basePrice: dto.basePrice,
        status: dto.status,
        seoTitle: dto.seoTitle,
        seoDescription: dto.seoDescription,
        images: { create: dto.images },
        variants: { create: dto.variants },
      },
      include: { images: true, variants: true },
    });
  }

  async updateProduct(userId: string, productId: string, dto: UpsertVendorProductDto) {
    const vendorId = await this.requireVendorId(userId);
    const existing = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!existing || existing.vendorId !== vendorId) {
      throw new ForbiddenException('You do not own this product');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId } });
      await tx.productVariant.deleteMany({ where: { productId } });
      return tx.product.update({
        where: { id: productId },
        data: {
          categoryId: dto.categoryId,
          sizeChartId: dto.sizeChartId || null,
          title: dto.title.trim(),
          slug: dto.slug.trim().toLowerCase(),
          brandLine: dto.brandLine,
          shortDesc: dto.shortDesc,
          description: dto.description,
          gender: dto.gender,
          fabricSpec: dto.fabricSpec,
          gsmWeight: dto.gsmWeight,
          careNotes: dto.careNotes,
          fitType: dto.fitType,
          basePrice: dto.basePrice,
          status: dto.status,
          seoTitle: dto.seoTitle,
          seoDescription: dto.seoDescription,
          images: { create: dto.images },
          variants: { create: dto.variants },
        },
        include: { images: true, variants: true },
      });
    });
  }

  async bulkProductAction(userId: string, productIds: string[], action: 'publish' | 'unpublish' | 'archive') {
    const vendorId = await this.requireVendorId(userId);
    const status =
      action === 'publish'
        ? ProductStatus.published
        : action === 'unpublish'
          ? ProductStatus.draft
          : ProductStatus.archived;

    return this.prisma.product.updateMany({
      where: { id: { in: productIds }, vendorId },
      data: { status },
    });
  }

  async exportProductsCsv(userId: string): Promise<string> {
    const products = await this.listProducts(userId);
    const lines = ['Title,Slug,Category,BasePrice,Status,TotalStock'];
    for (const p of products) {
      const stock = p.variants.reduce((s, v) => s + v.stockQty, 0);
      lines.push(`"${p.title.replace(/"/g, '""')}",${p.slug},"${p.category.name}",${p.basePrice},${p.status},${stock}`);
    }
    return lines.join('\n');
  }

  async listOrders(userId: string, status?: string) {
    const vendorId = await this.requireVendorId(userId);
    return this.prisma.vendorSubOrder.findMany({
      where: {
        vendorId,
        ...(status && status !== 'all' ? { fulfillmentStatus: status as FulfillmentStatus } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { orderNumber: true, paymentMethod: true, shippingSnapshot: true, createdAt: true } },
        items: true,
        returnsExchanges: true,
      },
    });
  }

  async shipSubOrder(userId: string, subOrderId: string, dto: ShipSubOrderDto) {
    const vendorId = await this.requireVendorId(userId);
    const subOrder = await this.prisma.vendorSubOrder.findUnique({
      where: { id: subOrderId },
      include: { order: { include: { user: { select: { email: true } } } } },
    });
    if (!subOrder || subOrder.vendorId !== vendorId) {
      throw new ForbiddenException('Sub-order access denied');
    }

    const updated = await this.prisma.vendorSubOrder.update({
      where: { id: subOrderId },
      data: {
        courierName: dto.courierName.trim(),
        trackingNo: dto.trackingNo.trim(),
        fulfillmentStatus: FulfillmentStatus.shipped,
      },
    });

    const recipient = subOrder.order.user?.email || subOrder.order.guestEmail;
    if (recipient) {
      await this.notifications.sendShipmentNotification(
        recipient,
        subOrder.order.orderNumber,
        dto.courierName,
        dto.trackingNo,
      );
    }

    return updated;
  }

  async updateSubOrderStatus(userId: string, subOrderId: string, status: FulfillmentStatus) {
    const vendorId = await this.requireVendorId(userId);
    const subOrder = await this.prisma.vendorSubOrder.findUnique({ where: { id: subOrderId } });
    if (!subOrder || subOrder.vendorId !== vendorId) {
      throw new ForbiddenException('Sub-order access denied');
    }

    const isDelivered = status === FulfillmentStatus.delivered;
    return this.prisma.vendorSubOrder.update({
      where: { id: subOrderId },
      data: {
        fulfillmentStatus: status,
        ...(isDelivered
          ? {
              deliveredAt: new Date(),
              escrowReleaseAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
            }
          : {}),
      },
    });
  }

  async getShippingLabelPdf(userId: string, subOrderId: string): Promise<Buffer> {
    const vendorId = await this.requireVendorId(userId);
    const subOrder = await this.prisma.vendorSubOrder.findUnique({
      where: { id: subOrderId },
      include: {
        vendor: { select: { storeName: true } },
        order: { select: { orderNumber: true, shippingSnapshot: true } },
        items: true,
      },
    });
    if (!subOrder || subOrder.vendorId !== vendorId) {
      throw new ForbiddenException('Sub-order access denied');
    }

    return this.pdfService.generateShippingLabel({
      id: subOrder.id,
      orderNumber: subOrder.order.orderNumber,
      vendorName: subOrder.vendor.storeName,
      courierName: subOrder.courierName,
      trackingNo: subOrder.trackingNo,
      shippingSnapshot: subOrder.order.shippingSnapshot as Record<string, string>,
      items: subOrder.items,
    });
  }

  async processReturn(userId: string, returnId: string, status: ReturnStatus) {
    const vendorId = await this.requireVendorId(userId);
    const req = await this.prisma.returnExchange.findUnique({
      where: { id: returnId },
      include: { subOrder: true, orderItem: true },
    });
    if (!req || req.subOrder.vendorId !== vendorId) {
      throw new ForbiddenException('Return request access denied');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.returnExchange.update({
        where: { id: returnId },
        data: { status },
      });

      if (status === ReturnStatus.approved && req.requestType === ReturnRequestType.size_exchange && req.targetVariantId) {
        await tx.productVariant.update({
          where: { id: req.targetVariantId },
          data: { stockQty: { decrement: req.orderItem.qty } },
        });
      }
      return updated;
    });
  }

  async getPayoutsAndLedger(userId: string) {
    const vendorId = await this.requireVendorId(userId);
    const [balances, ledger, payouts] = await Promise.all([
      this.escrowService.getVendorBalances(vendorId),
      this.prisma.vendorSubOrder.findMany({
        where: { vendorId },
        orderBy: { createdAt: 'desc' },
        include: { order: { select: { orderNumber: true, paymentMethod: true } } },
      }),
      this.prisma.vendorPayout.findMany({
        where: { vendorId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { balances, ledger, payouts };
  }

  async requestPayout(userId: string, email: string, dto: RequestPayoutDto) {
    const vendorId = await this.requireVendorId(userId);
    const balances = await this.escrowService.getVendorBalances(vendorId);
    if (dto.amount > balances.availableForPayout) {
      throw new BadRequestException('Requested amount exceeds available balance');
    }

    if (dto.otpCode) {
      await this.otpService.verifyOtp(email, dto.otpCode, 'payout_confirm');
    }

    return this.prisma.vendorPayout.create({
      data: {
        vendorId,
        amount: dto.amount,
        method: dto.method,
        target: dto.target,
        status: PayoutStatus.requested,
      },
    });
  }

  async exportLedgerCsv(userId: string): Promise<string> {
    const data = await this.getPayoutsAndLedger(userId);
    const lines = ['OrderNumber,SubTotal,Commission,VendorNet,EscrowStatus,FulfillmentStatus'];
    for (const row of data.ledger) {
      lines.push(
        `${row.order.orderNumber},${row.subTotal},${row.commissionAmount},${row.vendorNet},${row.escrowStatus},${row.fulfillmentStatus}`,
      );
    }
    return lines.join('\n');
  }

  async getMarketingData(userId: string) {
    const vendorId = await this.requireVendorId(userId);
    const [coupons, flashCampaigns, nominations, reviews] = await Promise.all([
      this.prisma.coupon.findMany({ where: { vendorId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.campaign.findMany({ where: { type: 'flash_sale', isActive: true } }),
      this.prisma.flashSaleItem.findMany({
        where: { vendorId },
        include: { product: { select: { title: true } }, campaign: { select: { title: true } } },
      }),
      this.prisma.review.findMany({
        where: { product: { vendorId } },
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true } },
          product: { select: { title: true, slug: true } },
        },
      }),
    ]);
    return { coupons, flashCampaigns, nominations, reviews };
  }

  async createCoupon(userId: string, dto: CreateVendorCouponDto) {
    const vendorId = await this.requireVendorId(userId);
    return this.prisma.coupon.create({
      data: {
        vendorId,
        code: dto.code.trim().toUpperCase(),
        type: dto.type,
        value: dto.value,
        minSpend: dto.minSpend,
        usageLimit: dto.usageLimit,
        expiresAt: new Date(dto.expiresAt),
      },
    });
  }

  async deleteCoupon(userId: string, couponId: string) {
    const vendorId = await this.requireVendorId(userId);
    const c = await this.prisma.coupon.findUnique({ where: { id: couponId } });
    if (!c || c.vendorId !== vendorId) throw new ForbiddenException('Coupon access denied');
    await this.prisma.coupon.delete({ where: { id: couponId } });
    return { deleted: true };
  }

  async nominateFlashSale(userId: string, campaignId: string, productId: string, discountPct: number) {
    const vendorId = await this.requireVendorId(userId);
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.vendorId !== vendorId) throw new ForbiddenException('Product access denied');
    return this.prisma.flashSaleItem.create({
      data: { campaignId, productId, vendorId, discountPct, isApproved: false },
    });
  }

  async replyReview(userId: string, reviewId: string, reply: string) {
    const vendorId = await this.requireVendorId(userId);
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      include: { product: true },
    });
    if (!review || review.product.vendorId !== vendorId) {
      throw new ForbiddenException('Review access denied');
    }
    return this.prisma.review.update({
      where: { id: reviewId },
      data: { vendorReply: reply.trim(), repliedAt: new Date() },
    });
  }

  async getSettings(userId: string) {
    const vendorId = await this.requireVendorId(userId);
    return this.prisma.vendor.findUnique({ where: { id: vendorId } });
  }

  async updateSettings(userId: string, body: Record<string, unknown>) {
    const vendorId = await this.requireVendorId(userId);
    return this.prisma.vendor.update({
      where: { id: vendorId },
      data: {
        ...(body.bio !== undefined ? { bio: String(body.bio) } : {}),
        ...(body.logoUrl !== undefined ? { logoUrl: String(body.logoUrl) } : {}),
        ...(body.bannerUrl !== undefined ? { bannerUrl: String(body.bannerUrl) } : {}),
        ...(body.instagramUrl !== undefined ? { instagramUrl: String(body.instagramUrl) } : {}),
        ...(body.websiteUrl !== undefined ? { websiteUrl: String(body.websiteUrl) } : {}),
        ...(body.returnPolicy !== undefined ? { returnPolicy: String(body.returnPolicy) } : {}),
        ...(body.shippingRules !== undefined ? { shippingRules: body.shippingRules as object } : {}),
        ...(body.payoutInfo !== undefined ? { payoutInfo: body.payoutInfo as object } : {}),
      },
    });
  }
}

@ApiTags('vendor-portal')
@Controller('vendor')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.vendor, UserRole.admin)
@ApiCookieAuth()
export class VendorPortalController {
  constructor(private readonly service: VendorPortalService) {}

  @Get('overview')
  overview(@CurrentUser() user: AuthUser) {
    return this.service.getOverview(user.sub);
  }

  @Get('products')
  products(@CurrentUser() user: AuthUser, @Query('status') status?: string, @Query('q') q?: string) {
    return this.service.listProducts(user.sub, status, q);
  }

  @Get('products/export')
  async exportProducts(@CurrentUser() user: AuthUser, @Res() res: Response) {
    const csv = await this.service.exportProductsCsv(user.sub);
    res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="catalog.csv"' });
    res.send(csv);
  }

  @Post('products')
  createProduct(@CurrentUser() user: AuthUser, @Body() dto: UpsertVendorProductDto) {
    return this.service.createProduct(user.sub, dto);
  }

  @Patch('products/:id')
  updateProduct(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpsertVendorProductDto,
  ) {
    return this.service.updateProduct(user.sub, id, dto);
  }

  @Post('products/bulk')
  bulkProducts(
    @CurrentUser() user: AuthUser,
    @Body('productIds') productIds: string[],
    @Body('action') action: 'publish' | 'unpublish' | 'archive',
  ) {
    return this.service.bulkProductAction(user.sub, productIds, action);
  }

  @Get('orders')
  orders(@CurrentUser() user: AuthUser, @Query('status') status?: string) {
    return this.service.listOrders(user.sub, status);
  }

  @Post('orders/:id/ship')
  @ApiOperation({ summary: 'Assign courier + tracking ID to sub-order and notify buyer' })
  ship(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: ShipSubOrderDto) {
    return this.service.shipSubOrder(user.sub, id, dto);
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: FulfillmentStatus,
  ) {
    return this.service.updateSubOrderStatus(user.sub, id, status);
  }

  @Get('orders/:id/label')
  async downloadLabel(@CurrentUser() user: AuthUser, @Param('id') id: string, @Res() res: Response) {
    const pdf = await this.service.getShippingLabelPdf(user.sub, id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="shipping-label-${id.slice(0, 8)}.pdf"`,
    });
    res.send(pdf);
  }

  @Patch('returns/:id')
  processReturn(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: ReturnStatus,
  ) {
    return this.service.processReturn(user.sub, id, status);
  }

  @Get('payouts')
  payouts(@CurrentUser() user: AuthUser) {
    return this.service.getPayoutsAndLedger(user.sub);
  }

  @Get('payouts/export')
  async exportLedger(@CurrentUser() user: AuthUser, @Res() res: Response) {
    const csv = await this.service.exportLedgerCsv(user.sub);
    res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="ledger.csv"' });
    res.send(csv);
  }

  @Post('payouts/request')
  requestPayout(@CurrentUser() user: AuthUser, @Body() dto: RequestPayoutDto) {
    return this.service.requestPayout(user.sub, user.email, dto);
  }

  @Get('marketing')
  marketing(@CurrentUser() user: AuthUser) {
    return this.service.getMarketingData(user.sub);
  }

  @Post('coupons')
  createCoupon(@CurrentUser() user: AuthUser, @Body() dto: CreateVendorCouponDto) {
    return this.service.createCoupon(user.sub, dto);
  }

  @Delete('coupons/:id')
  deleteCoupon(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.deleteCoupon(user.sub, id);
  }

  @Post('flash-nominations')
  nominateFlash(
    @CurrentUser() user: AuthUser,
    @Body('campaignId') campaignId: string,
    @Body('productId') productId: string,
    @Body('discountPct') discountPct: number,
  ) {
    return this.service.nominateFlashSale(user.sub, campaignId, productId, Number(discountPct));
  }

  @Post('reviews/:id/reply')
  replyReview(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body('reply') reply: string) {
    return this.service.replyReview(user.sub, id, reply);
  }

  @Get('settings')
  settings(@CurrentUser() user: AuthUser) {
    return this.service.getSettings(user.sub);
  }

  @Patch('settings')
  updateSettings(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.service.updateSettings(user.sub, body);
  }
}

@Module({
  imports: [EscrowModule, PdfModule, AuthModule],
  controllers: [VendorPortalController],
  providers: [VendorPortalService],
})
export class VendorPortalModule {}
