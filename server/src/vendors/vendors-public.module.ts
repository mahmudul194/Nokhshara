import {
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductStatus, VendorStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';

@Injectable()
export class VendorsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  async listApprovedVendors(q?: string, niche?: string) {
    const vendors = await this.prisma.vendor.findMany({
      where: {
        status: VendorStatus.approved,
        ...(q
          ? {
              OR: [
                { storeName: { contains: q, mode: 'insensitive' } },
                { city: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(niche ? { niche: { contains: niche, mode: 'insensitive' } } : {}),
      },
      orderBy: { ratingAvg: 'desc' },
      include: {
        _count: {
          select: {
            products: { where: { status: ProductStatus.published } },
            followers: true,
          },
        },
      },
    });
    return vendors;
  }

  async getVendorStorefront(slug: string, userId?: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { slug },
      include: {
        _count: {
          select: {
            products: { where: { status: ProductStatus.published } },
            followers: true,
          },
        },
      },
    });
    if (!vendor || vendor.status !== VendorStatus.approved) {
      throw new NotFoundException('Vendor store not found');
    }

    const [products, reviews, followRecord] = await Promise.all([
      this.prisma.product.findMany({
        where: { vendorId: vendor.id, status: ProductStatus.published },
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: { select: { id: true, storeName: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' } },
          variants: true,
        },
      }),
      this.prisma.review.findMany({
        where: { product: { vendorId: vendor.id } },
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true } },
          product: { select: { title: true, slug: true } },
        },
      }),
      userId
        ? this.prisma.vendorFollower.findUnique({
            where: { vendorId_userId: { vendorId: vendor.id, userId } },
          })
        : null,
    ]);

    return {
      vendor,
      isFollowing: Boolean(followRecord),
      products,
      reviews,
    };
  }

  async toggleFollow(slug: string, userId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { slug } });
    if (!vendor) throw new NotFoundException('Vendor not found');

    const existing = await this.prisma.vendorFollower.findUnique({
      where: { vendorId_userId: { vendorId: vendor.id, userId } },
    });

    if (existing) {
      await this.prisma.vendorFollower.delete({ where: { id: existing.id } });
      return { following: false };
    }

    await this.prisma.vendorFollower.create({
      data: { vendorId: vendor.id, userId },
    });
    return { following: true };
  }
}

@ApiTags('vendors')
@Controller('vendors')
export class VendorsPublicController {
  constructor(private readonly service: VendorsPublicService) {}

  @Get()
  @ApiOperation({ summary: 'List approved vendor storefronts' })
  list(@Query('q') q?: string, @Query('niche') niche?: string) {
    return this.service.listApprovedVendors(q, niche);
  }

  @Get(':slug')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get branded vendor storefront by slug' })
  getStore(@Param('slug') slug: string, @CurrentUser() user?: AuthUser) {
    return this.service.getVendorStorefront(slug, user?.sub);
  }

  @Post(':slug/follow')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Follow or unfollow a vendor store' })
  toggleFollow(@Param('slug') slug: string, @CurrentUser() user: AuthUser) {
    return this.service.toggleFollow(slug, user.sub);
  }
}

@Module({
  controllers: [VendorsPublicController],
  providers: [VendorsPublicService],
})
export class VendorsPublicModule {}
