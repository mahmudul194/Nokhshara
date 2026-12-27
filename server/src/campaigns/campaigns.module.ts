import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CampaignType, ProductStatus, VendorStatus } from '@prisma/client';
import { IsEmail, IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';
import { NotificationsService } from '../notifications/notifications.module';

class SubscribeNewsletterDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  name?: string;
}

const DEFAULT_WELCOME_POPUP = {
  enabled: true,
  kicker: 'Welcome to Nokshara',
  headline: 'Enjoy 10% Off Your First Order',
  subtitle: 'Get early access to new atelier releases, limited runs, and seasonal edits.',
  couponCode: 'WELCOME10',
  minSpendNote: 'Apply this code in your bag or at checkout on orders over BDT 1,500.',
  imageUrl: '/images/banners/welcome-popup.webp',
};

class ContactInquiryDto {
  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  orderNumber?: string;

  @IsString()
  message!: string;
}

const PRODUCT_CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  basePrice: true,
  gender: true,
  isFeatured: true,
  status: true,
  salesCount: true,
  vendor: { select: { id: true, storeName: true, slug: true, ratingAvg: true } },
  category: { select: { id: true, name: true, slug: true } },
  images: {
    take: 2,
    orderBy: { sortOrder: 'asc' as const },
    select: { id: true, url: true, colorName: true },
  },
  variants: {
    select: {
      id: true,
      colorName: true,
      colorHex: true,
      sizeLabel: true,
      price: true,
      salePrice: true,
      stockQty: true,
      reservedQty: true,
    },
  },
};

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async getHomeData() {
    const [campaigns, categories, vendors, flashSale, newArrivals, bestSellers, storefrontSetting] = await Promise.all([
      this.prisma.campaign.findMany({
        where: { isActive: true, type: { not: CampaignType.flash_sale } },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.category.findMany({
        where: { isActive: true, parentId: null },
        orderBy: { sortOrder: 'asc' },
        include: {
          children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
          _count: { select: { products: { where: { status: ProductStatus.published } } } },
        },
      }),
      this.prisma.vendor.findMany({
        where: { status: VendorStatus.approved },
        take: 8,
        orderBy: { ratingAvg: 'desc' },
        select: {
          id: true,
          storeName: true,
          slug: true,
          logoUrl: true,
          bannerUrl: true,
          city: true,
          niche: true,
          ratingAvg: true,
          _count: {
            select: {
              products: { where: { status: ProductStatus.published } },
              followers: true,
            },
          },
        },
      }),
      this.prisma.campaign.findFirst({
        where: { type: CampaignType.flash_sale, isActive: true },
        orderBy: { createdAt: 'desc' },
        include: {
          flashSaleItems: {
            where: { isApproved: true },
            take: 8,
            include: {
              product: {
                select: PRODUCT_CARD_SELECT,
              },
            },
          },
        },
      }),
      this.prisma.product.findMany({
        where: { status: ProductStatus.published },
        orderBy: [{ createdAt: 'desc' }],
        take: 8,
        select: PRODUCT_CARD_SELECT,
      }),
      this.prisma.product.findMany({
        where: { status: ProductStatus.published },
        orderBy: [{ salesCount: 'desc' }, { createdAt: 'desc' }],
        take: 8,
        select: PRODUCT_CARD_SELECT,
      }),
      this.prisma.platformSetting.findUnique({ where: { key: 'storefront' } }),
    ]);

    let flashDeals = (flashSale?.flashSaleItems || [])
      .map((item) => item.product)
      .filter((p) => p.status === ProductStatus.published);

    if (flashDeals.length === 0) {
      flashDeals = await this.prisma.product.findMany({
        where: {
          status: ProductStatus.published,
          variants: { some: { salePrice: { not: null } } },
        },
        orderBy: { salesCount: 'desc' },
        take: 4,
        select: PRODUCT_CARD_SELECT,
      });
    }

    return {
      announcements: campaigns.filter((c) => c.type === CampaignType.announcement),
      heroSlides: campaigns.filter((c) => c.type === CampaignType.hero_slide),
      sidePromos: campaigns.filter((c) => c.type === CampaignType.side_promo),
      lookbookBanners: campaigns.filter((c) => c.type === CampaignType.lookbook_banner),
      categories,
      vendors,
      featuredVendors: vendors,
      flashSale,
      flashSales: flashSale ? [flashSale] : [],
      flashDeals,
      newArrivals,
      bestSellers,
      storefront: (storefrontSetting?.value as Record<string, unknown>) || null,
    };
  }

  async getWelcomePopupConfig() {
    const setting = await this.prisma.platformSetting.findUnique({ where: { key: 'welcome_popup' } });
    const value = (setting?.value as Record<string, unknown>) || {};
    return {
      enabled: value.enabled !== false,
      kicker: typeof value.kicker === 'string' && value.kicker.trim() ? value.kicker : DEFAULT_WELCOME_POPUP.kicker,
      headline: typeof value.headline === 'string' && value.headline.trim() ? value.headline : DEFAULT_WELCOME_POPUP.headline,
      subtitle: typeof value.subtitle === 'string' && value.subtitle.trim() ? value.subtitle : DEFAULT_WELCOME_POPUP.subtitle,
      couponCode: typeof value.couponCode === 'string' && value.couponCode.trim() ? value.couponCode.trim().toUpperCase() : DEFAULT_WELCOME_POPUP.couponCode,
      minSpendNote: typeof value.minSpendNote === 'string' && value.minSpendNote.trim() ? value.minSpendNote : DEFAULT_WELCOME_POPUP.minSpendNote,
      imageUrl: typeof value.imageUrl === 'string' && value.imageUrl.trim() ? value.imageUrl : DEFAULT_WELCOME_POPUP.imageUrl,
    };
  }

  async subscribeNewsletter(email: string, name?: string) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name?.trim() || null;
    const popup = await this.getWelcomePopupConfig();

    const subscriber = await this.prisma.newsletterSubscriber.upsert({
      where: { email: cleanEmail },
      update: cleanName ? { name: cleanName } : {},
      create: { email: cleanEmail, name: cleanName },
    });

    this.notifications
      .sendWelcomeNewsletterEmail(cleanEmail, cleanName || subscriber.name || undefined, popup.couponCode, popup.minSpendNote)
      .catch(() => undefined);

    return {
      subscribed: true,
      welcomeCoupon: popup.couponCode,
      minSpendNote: popup.minSpendNote,
      name: subscriber.name,
    };
  }

  async submitContact(dto: ContactInquiryDto) {
    const adminEmail = process.env.ADMIN_EMAIL || 'concierge@nokshara.store';
    const orderRef = dto.orderNumber?.trim() ? ` (Order: ${dto.orderNumber.trim()})` : '';
    const escapeHtml = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    await this.notifications.sendEmail({
      to: adminEmail,
      subject: `Contact Inquiry from ${dto.name.trim()}${orderRef}`,
      html: `<div style="font-family:sans-serif;max-width:560px;padding:24px;">
        <h3>New Contact Message${escapeHtml(orderRef)}</h3>
        <p><strong>Name:</strong> ${escapeHtml(dto.name.trim())}</p>
        <p><strong>Email:</strong> ${escapeHtml(dto.email.trim())}</p>
        <p style="white-space:pre-wrap;margin-top:16px;">${escapeHtml(dto.message.trim())}</p>
      </div>`,
    });

    return { sent: true };
  }
}

@ApiTags('campaigns')
@Controller()
export class CampaignsController {
  constructor(private readonly service: CampaignsService) {}

  @Get('campaigns/home')
  @ApiOperation({ summary: 'Get homepage CMS sections, categories, flash sale, and partner stores' })
  getHome() {
    return this.service.getHomeData();
  }

  @Get('campaigns/welcome-popup')
  @ApiOperation({ summary: 'Get active welcome popup offer configuration' })
  getWelcomePopup() {
    return this.service.getWelcomePopupConfig();
  }

  @Post('newsletter/subscribe')
  @ApiOperation({ summary: 'Subscribe to newsletter and receive first-order coupon' })
  subscribe(@Body() dto: SubscribeNewsletterDto) {
    return this.service.subscribeNewsletter(dto.email, dto.name);
  }

  @Post('contact')
  @ApiOperation({ summary: 'Send a contact concierge inquiry email' })
  contact(@Body() dto: ContactInquiryDto) {
    return this.service.submitContact(dto);
  }
}

@Module({
  controllers: [CampaignsController],
  providers: [CampaignsService],
})
export class CampaignsModule {}
