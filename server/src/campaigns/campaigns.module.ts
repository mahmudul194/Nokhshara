import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CampaignType, ProductStatus, VendorStatus } from '@prisma/client';
import { IsEmail } from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';

class SubscribeNewsletterDto {
  @IsEmail()
  email!: string;
}

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService) {}

  async getHomeData() {
    const [campaigns, categories, vendors, flashSale] = await Promise.all([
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
        select: { id: true, storeName: true, slug: true, logoUrl: true, city: true, ratingAvg: true },
      }),
      this.prisma.campaign.findFirst({
        where: { type: CampaignType.flash_sale, isActive: true },
        orderBy: { createdAt: 'desc' },
        include: {
          flashSaleItems: {
            where: { isApproved: true },
            take: 5,
            include: {
              product: {
                include: {
                  vendor: { select: { id: true, storeName: true, slug: true } },
                  category: { select: { id: true, name: true, slug: true } },
                  images: { orderBy: { sortOrder: 'asc' } },
                  variants: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      announcements: campaigns.filter((c) => c.type === CampaignType.announcement),
      heroSlides: campaigns.filter((c) => c.type === CampaignType.hero_slide),
      sidePromos: campaigns.filter((c) => c.type === CampaignType.side_promo),
      lookbookBanners: campaigns.filter((c) => c.type === CampaignType.lookbook_banner),
      categories,
      vendors,
      flashSale,
    };
  }

  async subscribeNewsletter(email: string) {
    const clean = email.trim().toLowerCase();
    await this.prisma.newsletterSubscriber.upsert({
      where: { email: clean },
      update: {},
      create: { email: clean },
    });
    return { subscribed: true, welcomeCoupon: 'WELCOME10' };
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

  @Post('newsletter/subscribe')
  @ApiOperation({ summary: 'Subscribe to newsletter and receive first-order coupon' })
  subscribe(@Body() dto: SubscribeNewsletterDto) {
    return this.service.subscribeNewsletter(dto.email);
  }
}

@Module({
  controllers: [CampaignsController],
  providers: [CampaignsService],
})
export class CampaignsModule {}
