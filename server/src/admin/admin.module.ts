import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CampaignType,
  EscrowStatus,
  FulfillmentStatus,
  PayoutStatus,
  ProductStatus,
  ReturnStatus,
  TicketStatus,
  UserRole,
  VendorStatus,
} from '@prisma/client';
import { Request } from 'express';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
import { MediaModule, MediaService } from '../media/media.module';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly media: MediaService,
  ) {}

  async getOverview() {
    const [subOrders, activeVendors, activeSkus, openDisputes, pendingVendors, pendingProducts, pendingPayouts, topVendors] =
      await Promise.all([
        this.prisma.vendorSubOrder.findMany({
          orderBy: { createdAt: 'desc' },
          select: { subTotal: true, commissionAmount: true, createdAt: true },
        }),
        this.prisma.vendor.count({ where: { status: VendorStatus.approved } }),
        this.prisma.productVariant.count({ where: { product: { status: ProductStatus.published } } }),
        this.prisma.supportTicket.count({ where: { status: { in: [TicketStatus.open, TicketStatus.in_progress] } } }),
        this.prisma.vendor.findMany({ where: { status: VendorStatus.pending }, take: 5 }),
        this.prisma.product.findMany({ where: { status: ProductStatus.pending }, include: { vendor: { select: { storeName: true } } }, take: 5 }),
        this.prisma.vendorPayout.findMany({ where: { status: PayoutStatus.requested }, include: { vendor: { select: { storeName: true } } }, take: 5 }),
        this.prisma.vendor.findMany({
          where: { status: VendorStatus.approved },
          take: 5,
          orderBy: { ratingAvg: 'desc' },
          include: { subOrders: { select: { subTotal: true } } },
        }),
      ]);

    const totalGmv = subOrders.reduce((s, o) => s + Number(o.subTotal), 0);
    const commissionRevenue = subOrders.reduce((s, o) => s + Number(o.commissionAmount), 0);

    const chartMap = new Map<string, { gmv: number; comm: number }>();
    for (const o of subOrders) {
      const day = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const prev = chartMap.get(day) || { gmv: 0, comm: 0 };
      chartMap.set(day, {
        gmv: prev.gmv + Number(o.subTotal),
        comm: prev.comm + Number(o.commissionAmount),
      });
    }

    return {
      kpis: { totalGmv, commissionRevenue, activeVendors, activeSkus, openDisputes },
      chart: Array.from(chartMap.entries()).map(([label, v]) => ({
        label,
        value: v.gmv,
        secondaryValue: v.comm,
      })),
      leaderboard: topVendors.map((v) => ({
        id: v.id,
        storeName: v.storeName,
        slug: v.slug,
        ratingAvg: v.ratingAvg,
        gmv: v.subOrders.reduce((s, so) => s + Number(so.subTotal), 0),
      })),
      queues: { pendingVendors, pendingProducts, pendingPayouts },
    };
  }

  async getVendorsControl() {
    const [applicationsRaw, activeVendors, payouts] = await Promise.all([
      this.prisma.vendor.findMany({
        where: { status: VendorStatus.pending },
        orderBy: { createdAt: 'desc' },
        include: { owner: { select: { email: true, fullName: true, phone: true } } },
      }),
      this.prisma.vendor.findMany({
        where: { status: { in: [VendorStatus.approved, VendorStatus.suspended] } },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { products: true, subOrders: true } } },
      }),
      this.prisma.vendorPayout.findMany({
        orderBy: { createdAt: 'desc' },
        include: { vendor: { select: { storeName: true, slug: true } } },
      }),
    ]);

    const applications = await Promise.all(
      applicationsRaw.map(async (v) => {
        const docs = (v.kycDocs as Record<string, string>) || {};
        const signedUrl = docs.tradeLicensePath
          ? await this.media.getSignedKycUrl(docs.tradeLicensePath, 300)
          : null;
        return { ...v, kycSignedUrl: signedUrl };
      }),
    );

    return { applications, activeVendors, payouts };
  }

  async updateVendorStatus(actorId: string, vendorId: string, status: VendorStatus, ip?: string) {
    const vendor = await this.prisma.vendor.update({
      where: { id: vendorId },
      data: { status },
    });
    await this.audit.log({
      actorId,
      action: `VENDOR_STATUS_${status.toUpperCase()}`,
      entityType: 'vendor',
      entityId: vendorId,
      metadata: { storeName: vendor.storeName, status },
      ipAddress: ip,
    });
    return vendor;
  }

  async overrideCommission(actorId: string, vendorId: string, commissionPct: number, ip?: string) {
    const vendor = await this.prisma.vendor.update({
      where: { id: vendorId },
      data: { commissionPct },
    });
    await this.audit.log({
      actorId,
      action: 'VENDOR_COMMISSION_OVERRIDE',
      entityType: 'vendor',
      entityId: vendorId,
      metadata: { commissionPct },
      ipAddress: ip,
    });
    return vendor;
  }

  async resolvePayout(
    actorId: string,
    payoutId: string,
    status: PayoutStatus,
    refNo?: string,
    ip?: string,
  ) {
    const payout = await this.prisma.vendorPayout.update({
      where: { id: payoutId },
      data: { status, ...(refNo ? { refNo } : {}) },
    });
    await this.audit.log({
      actorId,
      action: `PAYOUT_${status.toUpperCase()}`,
      entityType: 'vendor_payout',
      entityId: payoutId,
      metadata: { amount: Number(payout.amount), refNo },
      ipAddress: ip,
    });
    return payout;
  }

  async getCatalogAndCms() {
    const [categories, sizeCharts, pendingProducts, campaigns, nominations] = await Promise.all([
      this.prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
      this.prisma.sizeChart.findMany(),
      this.prisma.product.findMany({
        where: { status: ProductStatus.pending },
        include: { vendor: { select: { storeName: true } }, category: { select: { name: true } } },
      }),
      this.prisma.campaign.findMany({ orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }] }),
      this.prisma.flashSaleItem.findMany({
        include: {
          product: { select: { title: true } },
          vendor: { select: { storeName: true } },
          campaign: { select: { title: true } },
        },
      }),
    ]);
    return { categories, sizeCharts, pendingProducts, campaigns, nominations };
  }

  async createCategory(actorId: string, body: { name: string; slug: string; parentId?: string }, ip?: string) {
    const cat = await this.prisma.category.create({
      data: {
        name: body.name.trim(),
        slug: body.slug.trim().toLowerCase(),
        parentId: body.parentId || null,
      },
    });
    await this.audit.log({
      actorId,
      action: 'CATEGORY_CREATED',
      entityType: 'category',
      entityId: cat.id,
      metadata: body,
      ipAddress: ip,
    });
    return cat;
  }

  async moderateProduct(actorId: string, productId: string, status: ProductStatus, ip?: string) {
    const prod = await this.prisma.product.update({
      where: { id: productId },
      data: { status },
    });
    await this.audit.log({
      actorId,
      action: `PRODUCT_MODERATED_${status.toUpperCase()}`,
      entityType: 'product',
      entityId: productId,
      ipAddress: ip,
    });
    return prod;
  }

  async upsertCampaign(
    actorId: string,
    body: {
      id?: string;
      type: CampaignType;
      title: string;
      kicker?: string;
      subtitle?: string;
      imageUrl?: string;
      ctaLabel?: string;
      ctaHref?: string;
      endsAt?: string;
      isActive?: boolean;
    },
    ip?: string,
  ) {
    const data = {
      type: body.type,
      title: body.title,
      kicker: body.kicker,
      subtitle: body.subtitle,
      imageUrl: body.imageUrl,
      ctaLabel: body.ctaLabel,
      ctaHref: body.ctaHref,
      endsAt: body.endsAt ? new Date(body.endsAt) : null,
      isActive: body.isActive ?? true,
    };

    const campaign = body.id
      ? await this.prisma.campaign.update({ where: { id: body.id }, data })
      : await this.prisma.campaign.create({ data });

    await this.audit.log({
      actorId,
      action: body.id ? 'CAMPAIGN_UPDATED' : 'CAMPAIGN_CREATED',
      entityType: 'campaign',
      entityId: campaign.id,
      metadata: { title: campaign.title, type: campaign.type },
      ipAddress: ip,
    });
    return campaign;
  }

  async approveFlashNomination(actorId: string, id: string, isApproved: boolean, ip?: string) {
    const item = await this.prisma.flashSaleItem.update({
      where: { id },
      data: { isApproved },
    });
    await this.audit.log({
      actorId,
      action: 'FLASH_NOMINATION_UPDATED',
      entityType: 'flash_sale_item',
      entityId: id,
      metadata: { isApproved },
      ipAddress: ip,
    });
    return item;
  }

  async getOperations() {
    const [orders, returns, settings, auditLogs] = await Promise.all([
      this.prisma.order.findMany({
        take: 30,
        orderBy: { createdAt: 'desc' },
        include: {
          subOrders: {
            include: { vendor: { select: { storeName: true } } },
          },
        },
      }),
      this.prisma.returnExchange.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true, email: true } },
          orderItem: { select: { titleSnapshot: true } },
          subOrder: { include: { vendor: { select: { storeName: true } } } },
        },
      }),
      this.prisma.platformSetting.findMany(),
      this.prisma.auditLog.findMany({
        take: 50,
        orderBy: { createdAt: 'desc' },
        include: { actor: { select: { fullName: true, email: true } } },
      }),
    ]);

    return { orders, returns, settings, auditLogs };
  }

  async interveneSubOrder(actorId: string, subOrderId: string, status: FulfillmentStatus, ip?: string) {
    const sub = await this.prisma.vendorSubOrder.update({
      where: { id: subOrderId },
      data: { fulfillmentStatus: status },
    });
    await this.audit.log({
      actorId,
      action: 'ADMIN_SUBORDER_INTERVENTION',
      entityType: 'vendor_sub_order',
      entityId: subOrderId,
      metadata: { status },
      ipAddress: ip,
    });
    return sub;
  }

  async resolveDispute(
    actorId: string,
    returnId: string,
    resolution: 'refund_buyer' | 'release_escrow',
    ip?: string,
  ) {
    const ret = await this.prisma.returnExchange.findUnique({ where: { id: returnId } });
    if (!ret) throw new NotFoundException('Dispute not found');

    await this.prisma.$transaction([
      this.prisma.returnExchange.update({
        where: { id: returnId },
        data: { status: resolution === 'refund_buyer' ? ReturnStatus.completed : ReturnStatus.rejected },
      }),
      this.prisma.vendorSubOrder.update({
        where: { id: ret.subOrderId },
        data: {
          escrowStatus: resolution === 'refund_buyer' ? EscrowStatus.refunded : EscrowStatus.released,
        },
      }),
    ]);

    await this.audit.log({
      actorId,
      action: `DISPUTE_${resolution.toUpperCase()}`,
      entityType: 'return_exchange',
      entityId: returnId,
      ipAddress: ip,
    });

    return { resolved: true, resolution };
  }

  async updateSetting(actorId: string, key: string, value: Record<string, unknown>, ip?: string) {
    const setting = await this.prisma.platformSetting.upsert({
      where: { key },
      update: { value: value as object },
      create: { key, value: value as object },
    });
    await this.audit.log({
      actorId,
      action: 'PLATFORM_SETTING_UPDATED',
      entityType: 'platform_setting',
      entityId: key,
      metadata: value,
      ipAddress: ip,
    });
    return setting;
  }
}

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.admin)
@ApiCookieAuth()
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('overview')
  overview() {
    return this.service.getOverview();
  }

  @Get('vendors')
  vendors() {
    return this.service.getVendorsControl();
  }

  @Patch('vendors/:id/status')
  updateVendorStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: VendorStatus,
    @Req() req: Request,
  ) {
    return this.service.updateVendorStatus(user.sub, id, status, req.ip);
  }

  @Patch('vendors/:id/commission')
  overrideCommission(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('commissionPct') commissionPct: number,
    @Req() req: Request,
  ) {
    return this.service.overrideCommission(user.sub, id, Number(commissionPct), req.ip);
  }

  @Patch('payouts/:id')
  resolvePayout(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: PayoutStatus,
    @Body('refNo') refNo?: string,
    @Req() req?: Request,
  ) {
    return this.service.resolvePayout(user.sub, id, status, refNo, req?.ip);
  }

  @Get('catalog')
  catalog() {
    return this.service.getCatalogAndCms();
  }

  @Post('categories')
  createCategory(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; slug: string; parentId?: string },
    @Req() req: Request,
  ) {
    return this.service.createCategory(user.sub, body, req.ip);
  }

  @Patch('products/:id/moderate')
  moderateProduct(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: ProductStatus,
    @Req() req: Request,
  ) {
    return this.service.moderateProduct(user.sub, id, status, req.ip);
  }

  @Post('campaigns')
  upsertCampaign(
    @CurrentUser() user: AuthUser,
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
  ) {
    return this.service.upsertCampaign(user.sub, body as never, req.ip);
  }

  @Patch('flash-nominations/:id')
  approveFlash(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('isApproved') isApproved: boolean,
    @Req() req: Request,
  ) {
    return this.service.approveFlashNomination(user.sub, id, Boolean(isApproved), req.ip);
  }

  @Get('operations')
  operations() {
    return this.service.getOperations();
  }

  @Patch('sub-orders/:id/status')
  interveneSubOrder(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: FulfillmentStatus,
    @Req() req: Request,
  ) {
    return this.service.interveneSubOrder(user.sub, id, status, req.ip);
  }

  @Patch('disputes/:id/resolve')
  resolveDispute(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('resolution') resolution: 'refund_buyer' | 'release_escrow',
    @Req() req: Request,
  ) {
    return this.service.resolveDispute(user.sub, id, resolution, req.ip);
  }

  @Patch('settings/:key')
  updateSetting(
    @CurrentUser() user: AuthUser,
    @Param('key') key: string,
    @Body('value') value: Record<string, unknown>,
    @Req() req: Request,
  ) {
    return this.service.updateSetting(user.sub, key, value, req.ip);
  }
}

@Module({
  imports: [MediaModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
