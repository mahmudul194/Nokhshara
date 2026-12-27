import {
  BadRequestException,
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
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CampaignType,
  CouponType,
  EscrowStatus,
  FulfillmentStatus,
  PayoutStatus,
  Prisma,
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
    const [
      subOrders,
      activeVendors,
      activeSkus,
      openDisputes,
      openReturns,
      orderCount,
      customerCount,
      pendingVendors,
      pendingProducts,
      pendingPayouts,
      topVendors,
      recentOrders,
      pendingVendorCount,
      pendingProductCount,
      pendingPayoutCount,
    ] = await Promise.all([
      this.prisma.vendorSubOrder.findMany({
        orderBy: { createdAt: 'desc' },
        select: { subTotal: true, commissionAmount: true, createdAt: true },
      }),
      this.prisma.vendor.count({ where: { status: VendorStatus.approved } }),
      this.prisma.productVariant.count({ where: { product: { status: ProductStatus.published } } }),
      this.prisma.supportTicket.count({
        where: { status: { in: [TicketStatus.open, TicketStatus.in_progress] } },
      }),
      this.prisma.returnExchange.count({
        where: { status: { in: [ReturnStatus.pending, ReturnStatus.approved] } },
      }),
      this.prisma.order.count(),
      this.prisma.user.count({ where: { role: UserRole.customer } }),
      this.prisma.vendor.findMany({ where: { status: VendorStatus.pending }, take: 5 }),
      this.prisma.product.findMany({
        where: { status: ProductStatus.pending },
        include: {
          vendor: { select: { storeName: true } },
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        },
        take: 5,
      }),
      this.prisma.vendorPayout.findMany({
        where: { status: PayoutStatus.requested },
        include: { vendor: { select: { storeName: true } } },
        take: 5,
      }),
      this.prisma.vendor.findMany({
        where: { status: VendorStatus.approved },
        take: 5,
        orderBy: { ratingAvg: 'desc' },
        include: { subOrders: { select: { subTotal: true } } },
      }),
      this.prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true, email: true } },
          subOrders: {
            select: {
              id: true,
              fulfillmentStatus: true,
              vendor: { select: { storeName: true } },
            },
          },
        },
      }),
      this.prisma.vendor.count({ where: { status: VendorStatus.pending } }),
      this.prisma.product.count({ where: { status: ProductStatus.pending } }),
      this.prisma.vendorPayout.count({ where: { status: PayoutStatus.requested } }),
    ]);

    const todayStr = new Date().toDateString();
    const totalGmv = subOrders.reduce((s, o) => s + Number(o.subTotal), 0);
    const commissionRevenue = subOrders.reduce((s, o) => s + Number(o.commissionAmount), 0);
    const todayRevenue = subOrders
      .filter((o) => new Date(o.createdAt).toDateString() === todayStr)
      .reduce((s, o) => s + Number(o.subTotal), 0);

    const chartMap = new Map<string, { gmv: number; comm: number }>();
    for (const o of subOrders) {
      const day = new Date(o.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const prev = chartMap.get(day) || { gmv: 0, comm: 0 };
      chartMap.set(day, {
        gmv: prev.gmv + Number(o.subTotal),
        comm: prev.comm + Number(o.commissionAmount),
      });
    }

    return {
      kpis: {
        totalGmv,
        commissionRevenue,
        todayRevenue,
        orderCount,
        customerCount,
        activeVendors,
        activeSkus,
        openDisputes,
        openReturns,
      },
      counts: {
        pendingVendors: pendingVendorCount,
        pendingProducts: pendingProductCount,
        pendingPayouts: pendingPayoutCount,
        openReturns,
        openTickets: openDisputes,
      },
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
      recentOrders,
      queues: { pendingVendors, pendingProducts, pendingPayouts },
    };
  }

  async getVendorsControl(q?: string, status?: string, page = 1, limit = 10) {
    const skip = (Math.max(1, page) - 1) * limit;
    const vendorWhere: Prisma.VendorWhereInput = {
      ...(status && status !== 'all'
        ? { status: status as VendorStatus }
        : { status: { in: [VendorStatus.approved, VendorStatus.suspended, VendorStatus.rejected] } }),
      ...(q
        ? {
            OR: [
              { storeName: { contains: q, mode: 'insensitive' } },
              { city: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [applicationsRaw, activeVendors, totalVendors, payouts] = await Promise.all([
      this.prisma.vendor.findMany({
        where: { status: VendorStatus.pending },
        orderBy: { createdAt: 'desc' },
        include: { owner: { select: { email: true, fullName: true, phone: true } } },
      }),
      this.prisma.vendor.findMany({
        where: vendorWhere,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { products: true, subOrders: true } } },
      }),
      this.prisma.vendor.count({ where: vendorWhere }),
      this.prisma.vendorPayout.findMany({
        orderBy: { createdAt: 'desc' },
        take: 25,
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

    return {
      applications,
      activeVendors,
      pagination: { page, limit, total: totalVendors, totalPages: Math.max(1, Math.ceil(totalVendors / limit)) },
      payouts,
    };
  }

  async updateVendorStatus(
    actorId: string,
    vendorId: string,
    status: VendorStatus,
    note?: string,
    ip?: string,
  ) {
    const vendor = await this.prisma.vendor.update({
      where: { id: vendorId },
      data: { status },
    });
    await this.audit.log({
      actorId,
      action: note ? `VENDOR_INFO_REQUESTED` : `VENDOR_STATUS_${status.toUpperCase()}`,
      entityType: 'vendor',
      entityId: vendorId,
      metadata: { storeName: vendor.storeName, status, note },
      ipAddress: ip,
    });
    return vendor;
  }

  async getUsers(q?: string, role?: string, page = 1, limit = 15) {
    const skip = (Math.max(1, page) - 1) * limit;
    const where: Prisma.UserWhereInput = {
      ...(q
        ? {
            OR: [
              { fullName: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
              { phone: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(role && role !== 'all' ? { role: role as UserRole } : {}),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          emailVerified: true,
          isActive: true,
          createdAt: true,
          vendor: { select: { id: true, storeName: true, slug: true, status: true } },
          _count: { select: { orders: true, reviews: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async updateUser(
    actorId: string,
    userId: string,
    body: { role?: UserRole; isActive?: boolean; emailVerified?: boolean },
    ip?: string,
  ) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(body.role !== undefined ? { role: body.role } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.emailVerified !== undefined ? { emailVerified: Boolean(body.emailVerified) } : {}),
      },
      select: { id: true, email: true, role: true, isActive: true, emailVerified: true },
    });
    await this.audit.log({
      actorId,
      action: 'USER_UPDATED',
      entityType: 'user',
      entityId: userId,
      metadata: body,
      ipAddress: ip,
    });
    return user;
  }

  async createVendorByAdmin(
    actorId: string,
    body: {
      ownerName: string;
      email: string;
      phone?: string;
      password?: string;
      storeName: string;
      slug: string;
      city?: string;
      niche?: string;
      bio?: string;
      commissionPct?: number;
    },
    ip?: string,
  ) {
    const cleanSlug = body.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!cleanSlug || !body.storeName?.trim() || !body.email?.trim()) {
      throw new BadRequestException('Store name, slug, and owner email are required');
    }

    const existingSlug = await this.prisma.vendor.findUnique({ where: { slug: cleanSlug } });
    if (existingSlug) {
      throw new BadRequestException(`Store slug "${cleanSlug}" is already taken`);
    }

    let owner = await this.prisma.user.findUnique({ where: { email: body.email.trim().toLowerCase() } });
    if (!owner) {
      const passwordHash = await argon2.hash(body.password || 'Vendor@12345');
      owner = await this.prisma.user.create({
        data: {
          email: body.email.trim().toLowerCase(),
          phone: body.phone?.trim() || null,
          fullName: body.ownerName?.trim() || body.storeName.trim(),
          passwordHash,
          role: UserRole.vendor,
          emailVerified: true,
        },
      });
    } else {
      const existingVendorForOwner = await this.prisma.vendor.findUnique({ where: { ownerId: owner.id } });
      if (existingVendorForOwner) {
        throw new BadRequestException('This user already owns a vendor store');
      }
      if (owner.role === UserRole.customer) {
        owner = await this.prisma.user.update({
          where: { id: owner.id },
          data: { role: UserRole.vendor },
        });
      }
    }

    const vendor = await this.prisma.vendor.create({
      data: {
        ownerId: owner.id,
        storeName: body.storeName.trim(),
        slug: cleanSlug,
        city: body.city?.trim() || 'Dhaka',
        niche: body.niche?.trim() || 'Minimalist Apparel',
        bio: body.bio?.trim() || 'Curated independent fashion house on Nokshara.',
        logoUrl: '/images/vendors/serein-logo.webp',
        bannerUrl: '/images/vendors/serein-cover.webp',
        status: VendorStatus.approved,
        commissionPct: body.commissionPct ?? 10,
      },
    });

    await this.audit.log({
      actorId,
      action: 'VENDOR_CREATED_BY_ADMIN',
      entityType: 'vendor',
      entityId: vendor.id,
      metadata: { storeName: vendor.storeName, slug: vendor.slug, email: owner.email },
      ipAddress: ip,
    });

    return vendor;
  }

  async getPayouts(status?: string, page = 1, limit = 15) {
    const skip = (Math.max(1, page) - 1) * limit;
    const where: Prisma.VendorPayoutWhereInput =
      status && status !== 'all' ? { status: status as PayoutStatus } : {};

    const [payouts, total] = await Promise.all([
      this.prisma.vendorPayout.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { vendor: { select: { id: true, storeName: true, slug: true } } },
      }),
      this.prisma.vendorPayout.count({ where }),
    ]);

    return {
      payouts,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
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

  async getCatalogAndCms(q?: string, status?: string, page = 1, limit = 12) {
    const skip = (Math.max(1, page) - 1) * limit;
    const productWhere: Prisma.ProductWhereInput = {
      ...(q ? { title: { contains: q, mode: 'insensitive' } } : {}),
      ...(status && status !== 'all' ? { status: status as ProductStatus } : {}),
    };
    const [categories, sizeCharts, pendingProducts, products, totalProducts, vendors, campaigns, nominations, attrRow] = await Promise.all([
      this.prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
      this.prisma.sizeChart.findMany(),
      this.prisma.product.findMany({
        where: { status: ProductStatus.pending },
        include: {
          vendor: { select: { storeName: true } },
          category: { select: { name: true } },
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        },
      }),
      this.prisma.product.findMany({
        where: productWhere,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: { select: { storeName: true } },
          category: { select: { id: true, name: true } },
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        },
      }),
      this.prisma.product.count({ where: productWhere }),
      this.prisma.vendor.findMany({ select: { id: true, storeName: true }, orderBy: { storeName: 'asc' } }),
      this.prisma.campaign.findMany({ orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }] }),
      this.prisma.flashSaleItem.findMany({
        include: {
          product: { select: { title: true } },
          vendor: { select: { storeName: true } },
          campaign: { select: { title: true } },
        },
      }),
      this.prisma.platformSetting.findUnique({ where: { key: 'fashion_attributes' } }),
    ]);
    const attributes = (attrRow?.value as Record<string, unknown>) || {
      fabricTags: ['Organic Linen', 'Hand-Loomed Khadi', 'Mulberry Silk', 'Combed Cotton', 'Merino Wool'],
      colorSwatches: [
        { name: 'Alabaster', hex: '#EDEAE2' },
        { name: 'Obsidian', hex: '#18181B' },
        { name: 'Botanical Pine', hex: '#1B3B2B' },
        { name: 'Terracotta', hex: '#C84B31' },
      ],
    };
    return {
      categories,
      sizeCharts,
      pendingProducts,
      products,
      productsPagination: { page, limit, total: totalProducts, totalPages: Math.max(1, Math.ceil(totalProducts / limit)) },
      vendors,
      campaigns,
      nominations,
      attributes,
    };
  }

  async createCategory(
    actorId: string,
    body: { name: string; slug: string; parentId?: string; sortOrder?: number },
    ip?: string,
  ) {
    const cat = await this.prisma.category.create({
      data: {
        name: body.name.trim(),
        slug: body.slug.trim().toLowerCase(),
        parentId: body.parentId || null,
        sortOrder: body.sortOrder ?? 0,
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

  async updateCategory(
    actorId: string,
    id: string,
    body: { name?: string; slug?: string; sortOrder?: number; isActive?: boolean; parentId?: string | null },
    ip?: string,
  ) {
    const cat = await this.prisma.category.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.slug !== undefined ? { slug: body.slug.trim().toLowerCase() } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.parentId !== undefined ? { parentId: body.parentId || null } : {}),
      },
    });
    await this.audit.log({
      actorId,
      action: 'CATEGORY_UPDATED',
      entityType: 'category',
      entityId: id,
      metadata: body,
      ipAddress: ip,
    });
    return cat;
  }

  async createSizeChart(
    actorId: string,
    body: { name: string; categoryHint?: string; modelRef?: string },
    ip?: string,
  ) {
    const chart = await this.prisma.sizeChart.create({
      data: {
        name: body.name.trim(),
        categoryHint: body.categoryHint,
        modelRef: body.modelRef || 'Model is 5\'10" wearing Size M',
        measurements: [
          { size: 'S', chestCm: 100, waistCm: 88, shoulderCm: 45, sleeveCm: 62, lengthCm: 71 },
          { size: 'M', chestCm: 106, waistCm: 94, shoulderCm: 47, sleeveCm: 64, lengthCm: 73 },
          { size: 'L', chestCm: 112, waistCm: 100, shoulderCm: 49, sleeveCm: 65, lengthCm: 75 },
        ],
      },
    });
    await this.audit.log({
      actorId,
      action: 'SIZE_CHART_CREATED',
      entityType: 'size_chart',
      entityId: chart.id,
      metadata: body,
      ipAddress: ip,
    });
    return chart;
  }

  async createProductByAdmin(
    actorId: string,
    body: {
      title: string;
      vendorId?: string;
      categoryId: string;
      gender?: string;
      basePrice: number;
      salePrice?: number | null;
      fabricSpec?: string;
      description?: string;
      imageUrl?: string;
      sizes?: string;
      colorName?: string;
      colorHex?: string;
      stockQty?: number;
      status?: ProductStatus;
      isFeatured?: boolean;
    },
    ip?: string,
  ) {
    let targetVendorId = body.vendorId;
    if (!targetVendorId || targetVendorId === 'house') {
      let house = await this.prisma.vendor.findUnique({ where: { slug: 'nokshara-house' } });
      if (!house) {
        house = await this.prisma.vendor.create({
          data: {
            ownerId: actorId,
            storeName: 'Nokshara House',
            slug: 'nokshara-house',
            bio: 'Official Nokshara house label.',
            city: 'Dhaka',
            niche: 'House Edit',
            status: VendorStatus.approved,
          },
        });
      }
      targetVendorId = house.id;
    }

    const baseSlug = body.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug || 'garment'}-${Date.now().toString(36)}`;
    const sizeList = (body.sizes || 'S,M,L,XL')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const qty = Math.max(0, Number(body.stockQty ?? 15));
    const colorName = (body.colorName || 'Alabaster').trim();
    const colorHex = (body.colorHex || '#EDEAE2').trim();

    const prod = await this.prisma.product.create({
      data: {
        vendorId: targetVendorId,
        categoryId: body.categoryId,
        title: body.title.trim(),
        slug,
        description: body.description?.trim() || `${body.title.trim()} crafted in small batches.`,
        fabricSpec: body.fabricSpec?.trim() || '100% Natural Fiber',
        gender: body.gender || 'Unisex',
        basePrice: Number(body.basePrice),
        status: body.status || ProductStatus.published,
        isFeatured: Boolean(body.isFeatured),
        images: {
          create: [
            {
              url: body.imageUrl?.trim() || '/images/products/shirt-1.webp',
              colorName,
              sortOrder: 0,
            },
          ],
        },
        variants: {
          create: (sizeList.length ? sizeList : ['M']).map((sz, i) => ({
            sku: `NK-${Date.now().toString(36).toUpperCase()}-${i + 1}`,
            colorName,
            colorHex,
            sizeLabel: sz,
            price: Number(body.basePrice),
            salePrice: body.salePrice ? Number(body.salePrice) : null,
            stockQty: qty,
          })),
        },
      },
    });
    await this.audit.log({
      actorId,
      action: 'PRODUCT_CREATED_BY_ADMIN',
      entityType: 'product',
      entityId: prod.id,
      metadata: { title: prod.title, categoryId: prod.categoryId, gender: prod.gender },
      ipAddress: ip,
    });
    return prod;
  }

  async updateProductByAdmin(
    actorId: string,
    productId: string,
    body: {
      title?: string;
      basePrice?: number;
      categoryId?: string;
      status?: ProductStatus;
      isFeatured?: boolean;
      imageUrl?: string;
      description?: string;
      gender?: string;
    },
    ip?: string,
  ) {
    const prod = await this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(body.title !== undefined ? { title: body.title.trim() } : {}),
        ...(body.basePrice !== undefined ? { basePrice: Number(body.basePrice) } : {}),
        ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
        ...(body.description !== undefined ? { description: body.description.trim() } : {}),
        ...(body.gender !== undefined ? { gender: body.gender } : {}),
      },
    });
    if (body.imageUrl?.trim()) {
      await this.prisma.productImage.deleteMany({ where: { productId } });
      await this.prisma.productImage.create({
        data: { productId, url: body.imageUrl.trim(), sortOrder: 0 },
      });
    }
    await this.audit.log({
      actorId,
      action: 'PRODUCT_UPDATED_BY_ADMIN',
      entityType: 'product',
      entityId: productId,
      metadata: body,
      ipAddress: ip,
    });
    return prod;
  }

  async deleteProductByAdmin(actorId: string, productId: string, ip?: string) {
    const prod = await this.prisma.product.delete({ where: { id: productId } });
    await this.audit.log({
      actorId,
      action: 'PRODUCT_DELETED_BY_ADMIN',
      entityType: 'product',
      entityId: productId,
      metadata: { title: prod.title },
      ipAddress: ip,
    });
    return { deleted: true };
  }

  async moderateProduct(
    actorId: string,
    productId: string,
    status: ProductStatus,
    reason?: string,
    ip?: string,
  ) {
    const prod = await this.prisma.product.update({
      where: { id: productId },
      data: { status },
    });
    await this.audit.log({
      actorId,
      action: `PRODUCT_MODERATED_${status.toUpperCase()}`,
      entityType: 'product',
      entityId: productId,
      metadata: { reason },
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
      startsAt?: string;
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
      startsAt: body.startsAt ? new Date(body.startsAt) : null,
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

  async deleteCampaign(actorId: string, id: string, ip?: string) {
    await this.prisma.campaign.delete({ where: { id } });
    await this.audit.log({
      actorId,
      action: 'CAMPAIGN_DELETED',
      entityType: 'campaign',
      entityId: id,
      ipAddress: ip,
    });
    return { deleted: true };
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

  async getOperations(orderQ?: string, orderStatus?: string, auditAction?: string, page = 1, limit = 10) {
    const skip = (Math.max(1, page) - 1) * limit;
    const orderWhere: Prisma.OrderWhereInput = {
      ...(orderQ ? { orderNumber: { contains: orderQ, mode: 'insensitive' } } : {}),
      ...(orderStatus && orderStatus !== 'all'
        ? { subOrders: { some: { fulfillmentStatus: orderStatus as FulfillmentStatus } } }
        : {}),
    };

    const auditWhere: Prisma.AuditLogWhereInput = {
      ...(auditAction ? { action: { contains: auditAction, mode: 'insensitive' } } : {}),
    };

    const [orders, totalOrders, returns, settings, auditLogs] = await Promise.all([
      this.prisma.order.findMany({
        where: orderWhere,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          subOrders: {
            include: { vendor: { select: { storeName: true } } },
          },
        },
      }),
      this.prisma.order.count({ where: orderWhere }),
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
        where: auditWhere,
        take: 40,
        orderBy: { createdAt: 'desc' },
        include: { actor: { select: { fullName: true, email: true } } },
      }),
    ]);

    return {
      orders,
      ordersPagination: {
        page,
        limit,
        total: totalOrders,
        totalPages: Math.max(1, Math.ceil(totalOrders / limit)),
      },
      returns,
      settings,
      auditLogs,
    };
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

  async getSetting(key: string) {
    return this.prisma.platformSetting.findUnique({ where: { key } });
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

  async globalSearch(q: string) {
    const term = (q || '').trim();
    if (!term) return { orders: [], products: [], vendors: [], users: [] };
    const [orders, products, vendors, users] = await Promise.all([
      this.prisma.order.findMany({
        where: { orderNumber: { contains: term, mode: 'insensitive' } },
        take: 5,
        select: { id: true, orderNumber: true, grandTotal: true, paymentStatus: true },
      }),
      this.prisma.product.findMany({
        where: { title: { contains: term, mode: 'insensitive' } },
        take: 5,
        select: { id: true, title: true, status: true, basePrice: true },
      }),
      this.prisma.vendor.findMany({
        where: { storeName: { contains: term, mode: 'insensitive' } },
        take: 5,
        select: { id: true, storeName: true, status: true },
      }),
      this.prisma.user.findMany({
        where: {
          OR: [
            { fullName: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, fullName: true, email: true, role: true },
      }),
    ]);
    return { orders, products, vendors, users };
  }

  async getCoupons() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: { vendor: { select: { storeName: true } } },
    });
  }

  async createCoupon(
    actorId: string,
    body: {
      code: string;
      type: CouponType;
      value: number;
      minSpend?: number;
      usageLimit?: number;
      expiresAt: string;
    },
    ip?: string,
  ) {
    const code = body.code.trim().toUpperCase();
    const coupon = await this.prisma.coupon.create({
      data: {
        code,
        type: body.type,
        value: Number(body.value),
        minSpend: Number(body.minSpend ?? 0),
        usageLimit: Math.max(1, Number(body.usageLimit ?? 100)),
        expiresAt: new Date(body.expiresAt),
        isActive: true,
      },
    });
    await this.audit.log({
      actorId,
      action: 'COUPON_CREATED',
      entityType: 'coupon',
      entityId: coupon.id,
      metadata: { code },
      ipAddress: ip,
    });
    return coupon;
  }

  async updateCoupon(
    actorId: string,
    id: string,
    body: { isActive?: boolean; value?: number; usageLimit?: number; expiresAt?: string },
    ip?: string,
  ) {
    const coupon = await this.prisma.coupon.update({
      where: { id },
      data: {
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.value !== undefined ? { value: Number(body.value) } : {}),
        ...(body.usageLimit !== undefined ? { usageLimit: Number(body.usageLimit) } : {}),
        ...(body.expiresAt !== undefined ? { expiresAt: new Date(body.expiresAt) } : {}),
      },
    });
    await this.audit.log({
      actorId,
      action: 'COUPON_UPDATED',
      entityType: 'coupon',
      entityId: id,
      metadata: body,
      ipAddress: ip,
    });
    return coupon;
  }

  async deleteCoupon(actorId: string, id: string, ip?: string) {
    await this.prisma.coupon.delete({ where: { id } });
    await this.audit.log({
      actorId,
      action: 'COUPON_DELETED',
      entityType: 'coupon',
      entityId: id,
      ipAddress: ip,
    });
    return { deleted: true };
  }

  async getSupportTickets(status?: string) {
    return this.prisma.supportTicket.findMany({
      where: status && status !== 'all' ? { status: status as TicketStatus } : {},
      orderBy: { updatedAt: 'desc' },
      include: {
        user: { select: { fullName: true, email: true } },
        order: { select: { orderNumber: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { sender: { select: { fullName: true, role: true } } },
        },
      },
    });
  }

  async replySupportTicket(
    actorId: string,
    ticketId: string,
    message: string,
    status?: TicketStatus,
    ip?: string,
  ) {
    if (!message?.trim()) throw new BadRequestException('Reply message cannot be empty');
    const created = await this.prisma.supportMessage.create({
      data: {
        ticketId,
        senderId: actorId,
        body: message.trim(),
      },
    });
    await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: { status: status || TicketStatus.in_progress },
    });
    await this.audit.log({
      actorId,
      action: 'SUPPORT_TICKET_REPLIED',
      entityType: 'support_ticket',
      entityId: ticketId,
      ipAddress: ip,
    });
    return created;
  }

  async updateSupportTicketStatus(
    actorId: string,
    ticketId: string,
    status: TicketStatus,
    ip?: string,
  ) {
    const ticket = await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: { status },
    });
    await this.audit.log({
      actorId,
      action: 'SUPPORT_TICKET_STATUS_UPDATED',
      entityType: 'support_ticket',
      entityId: ticketId,
      metadata: { status },
      ipAddress: ip,
    });
    return ticket;
  }

  async getReviews() {
    return this.prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      take: 60,
      include: {
        user: { select: { fullName: true, email: true } },
        product: { select: { title: true, slug: true } },
      },
    });
  }

  async deleteReview(actorId: string, id: string, ip?: string) {
    await this.prisma.review.delete({ where: { id } });
    await this.audit.log({
      actorId,
      action: 'REVIEW_DELETED',
      entityType: 'review',
      entityId: id,
      ipAddress: ip,
    });
    return { deleted: true };
  }

  async getNewsletterSubscribers(q?: string) {
    const where: Prisma.NewsletterSubscriberWhereInput = q?.trim()
      ? {
          OR: [
            { email: { contains: q.trim(), mode: 'insensitive' } },
            { name: { contains: q.trim(), mode: 'insensitive' } },
          ],
        }
      : {};

    const [subscribers, total] = await Promise.all([
      this.prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 500,
      }),
      this.prisma.newsletterSubscriber.count({ where }),
    ]);

    return { subscribers, total };
  }

  async deleteNewsletterSubscriber(actorId: string, id: string, ip?: string) {
    await this.prisma.newsletterSubscriber.delete({ where: { id } });
    await this.audit.log({
      actorId,
      action: 'NEWSLETTER_SUBSCRIBER_DELETED',
      entityType: 'newsletter_subscriber',
      entityId: id,
      ipAddress: ip,
    });
    return { deleted: true };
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
  vendors(
    @Query('q') q?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.getVendorsControl(q, status, Number(page || 1), Number(limit || 10));
  }

  @Patch('vendors/:id/status')
  updateVendorStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: VendorStatus,
    @Body('note') note?: string,
    @Req() req?: Request,
  ) {
    return this.service.updateVendorStatus(user.sub, id, status, note, req?.ip);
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
  catalog(
    @Query('q') q?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
  ) {
    return this.service.getCatalogAndCms(q, status, Number(page || 1), 12);
  }

  @Post('categories')
  createCategory(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; slug: string; parentId?: string; sortOrder?: number },
    @Req() req: Request,
  ) {
    return this.service.createCategory(user.sub, body, req.ip);
  }

  @Patch('categories/:id')
  updateCategory(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { name?: string; slug?: string; sortOrder?: number; isActive?: boolean; parentId?: string | null },
    @Req() req: Request,
  ) {
    return this.service.updateCategory(user.sub, id, body, req.ip);
  }

  @Patch('products/:id')
  updateProduct(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { title?: string; basePrice?: number; categoryId?: string; status?: ProductStatus; isFeatured?: boolean },
    @Req() req: Request,
  ) {
    return this.service.updateProductByAdmin(user.sub, id, body, req.ip);
  }

  @Post('size-charts')
  createSizeChart(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; categoryHint?: string; modelRef?: string },
    @Req() req: Request,
  ) {
    return this.service.createSizeChart(user.sub, body, req.ip);
  }

  @Post('products')
  createProduct(
    @CurrentUser() user: AuthUser,
    @Body() body: {
      title: string;
      vendorId?: string;
      categoryId: string;
      gender?: string;
      basePrice: number;
      salePrice?: number | null;
      fabricSpec?: string;
      description?: string;
      imageUrl?: string;
      sizes?: string;
      colorName?: string;
      colorHex?: string;
      stockQty?: number;
      status?: ProductStatus;
      isFeatured?: boolean;
    },
    @Req() req: Request,
  ) {
    return this.service.createProductByAdmin(user.sub, body, req.ip);
  }

  @Patch('products/:id/moderate')
  moderateProduct(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: ProductStatus,
    @Body('reason') reason?: string,
    @Req() req?: Request,
  ) {
    return this.service.moderateProduct(user.sub, id, status, reason, req?.ip);
  }

  @Post('campaigns')
  upsertCampaign(
    @CurrentUser() user: AuthUser,
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
  ) {
    return this.service.upsertCampaign(user.sub, body as never, req.ip);
  }

  @Patch('campaigns/:id')
  toggleCampaign(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
  ) {
    return this.service.upsertCampaign(user.sub, { ...body, id } as never, req.ip);
  }

  @Delete('campaigns/:id')
  deleteCampaign(@CurrentUser() user: AuthUser, @Param('id') id: string, @Req() req: Request) {
    return this.service.deleteCampaign(user.sub, id, req.ip);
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
  operations(
    @Query('orderQ') orderQ?: string,
    @Query('orderStatus') orderStatus?: string,
    @Query('auditAction') auditAction?: string,
    @Query('page') page?: string,
  ) {
    return this.service.getOperations(orderQ, orderStatus, auditAction, Number(page || 1), 10);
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

  @Get('settings/:key')
  getSetting(@Param('key') key: string) {
    return this.service.getSetting(key);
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

  @Delete('products/:id')
  deleteProduct(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.service.deleteProductByAdmin(user.sub, id, req.ip);
  }

  @Get('search')
  search(@Query('q') q?: string) {
    return this.service.globalSearch(q || '');
  }

  @Get('coupons')
  coupons() {
    return this.service.getCoupons();
  }

  @Post('coupons')
  createCoupon(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      code: string;
      type: CouponType;
      value: number;
      minSpend?: number;
      usageLimit?: number;
      expiresAt: string;
    },
    @Req() req: Request,
  ) {
    return this.service.createCoupon(user.sub, body, req.ip);
  }

  @Patch('coupons/:id')
  updateCoupon(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { isActive?: boolean; value?: number; usageLimit?: number; expiresAt?: string },
    @Req() req: Request,
  ) {
    return this.service.updateCoupon(user.sub, id, body, req.ip);
  }

  @Delete('coupons/:id')
  deleteCoupon(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.service.deleteCoupon(user.sub, id, req.ip);
  }

  @Get('support')
  support(@Query('status') status?: string) {
    return this.service.getSupportTickets(status);
  }

  @Post('support/:id/reply')
  replySupport(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { message: string; status?: TicketStatus },
    @Req() req: Request,
  ) {
    return this.service.replySupportTicket(user.sub, id, body.message, body.status, req.ip);
  }

  @Patch('support/:id/status')
  updateSupportStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: TicketStatus,
    @Req() req: Request,
  ) {
    return this.service.updateSupportTicketStatus(user.sub, id, status, req.ip);
  }

  @Get('reviews')
  reviews() {
    return this.service.getReviews();
  }

  @Delete('reviews/:id')
  deleteReview(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.service.deleteReview(user.sub, id, req.ip);
  }

  @Get('users')
  users(
    @Query('q') q?: string,
    @Query('role') role?: string,
    @Query('page') page?: string,
  ) {
    return this.service.getUsers(q, role, Number(page || 1), 15);
  }

  @Patch('users/:id')
  updateUser(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { role?: UserRole; isActive?: boolean; emailVerified?: boolean },
    @Req() req: Request,
  ) {
    return this.service.updateUser(user.sub, id, body, req.ip);
  }

  @Post('vendors')
  createVendor(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      ownerName: string;
      email: string;
      phone?: string;
      password?: string;
      storeName: string;
      slug: string;
      city?: string;
      niche?: string;
      bio?: string;
      commissionPct?: number;
    },
    @Req() req: Request,
  ) {
    return this.service.createVendorByAdmin(user.sub, body, req.ip);
  }

  @Get('payouts')
  payouts(@Query('status') status?: string, @Query('page') page?: string) {
    return this.service.getPayouts(status, Number(page || 1), 15);
  }

  @Get('newsletter')
  newsletter(@Query('q') q?: string) {
    return this.service.getNewsletterSubscribers(q);
  }

  @Delete('newsletter/:id')
  deleteNewsletter(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.service.deleteNewsletterSubscriber(user.sub, id, req.ip);
  }
}

@Module({
  imports: [MediaModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
