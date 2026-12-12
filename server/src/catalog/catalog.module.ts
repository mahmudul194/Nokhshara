import {
  BadRequestException,
  Body,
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
import { FitFeedback, Prisma, ProductStatus } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsEnum(FitFeedback)
  fitFeedback!: FitFeedback;

  @IsString()
  comment!: string;

  @IsOptional()
  photos?: string[];
}

export interface ProductFilterQuery {
  category?: string;
  gender?: string;
  size?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
  fabric?: string;
  vendor?: string;
  minDiscount?: string;
  inStock?: string;
  sort?: string;
  tab?: string;
  q?: string;
  page?: string;
  limit?: string;
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getCategoryTree() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { products: { where: { status: ProductStatus.published } } } },
      },
    });
    return categories;
  }

  async listProducts(query: ProductFilterQuery) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(48, Math.max(1, Number(query.limit || 16)));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      status: ProductStatus.published,
      vendor: { status: 'approved' },
    };

    if (query.category) {
      where.OR = [
        { category: { slug: query.category } },
        { category: { parent: { slug: query.category } } },
      ];
    }

    if (query.gender) {
      where.gender = { equals: query.gender, mode: 'insensitive' };
    }

    if (query.fabric) {
      where.fabricSpec = { contains: query.fabric, mode: 'insensitive' };
    }

    if (query.vendor) {
      where.vendor = { status: 'approved', slug: query.vendor };
    }

    if (query.tab === 'under_budget') {
      where.basePrice = { lte: 3500 };
    }

    if (query.q) {
      const term = query.q.trim();
      where.AND = [
        {
          OR: [
            { title: { contains: term, mode: 'insensitive' } },
            { fabricSpec: { contains: term, mode: 'insensitive' } },
            { category: { name: { contains: term, mode: 'insensitive' } } },
            { vendor: { storeName: { contains: term, mode: 'insensitive' } } },
          ],
        },
      ];
    }

    const variantSome: Prisma.ProductVariantWhereInput = {};
    if (query.size) {
      variantSome.sizeLabel = { in: query.size.split(',').map((s) => s.trim()) };
    }
    if (query.color) {
      variantSome.colorName = { in: query.color.split(',').map((c) => c.trim()) };
    }
    if (query.minPrice || query.maxPrice) {
      variantSome.price = {
        ...(query.minPrice ? { gte: Number(query.minPrice) } : {}),
        ...(query.maxPrice ? { lte: Number(query.maxPrice) } : {}),
      };
    }
    if (query.inStock === 'true') {
      variantSome.stockQty = { gt: 0 };
    }
    if (query.minDiscount) {
      variantSome.salePrice = { not: null };
    }
    if (Object.keys(variantSome).length > 0) {
      where.variants = { some: variantSome };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { isFeatured: 'desc' };
    switch (query.sort) {
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'best_selling':
        orderBy = { salesCount: 'desc' };
        break;
      case 'price_asc':
        orderBy = { basePrice: 'asc' };
        break;
      case 'price_desc':
        orderBy = { basePrice: 'desc' };
        break;
      case 'rating':
        orderBy = { ratingAvg: 'desc' };
        break;
      default:
        if (query.tab === 'new_arrivals') orderBy = { createdAt: 'desc' };
        else if (query.tab === 'best_sellers') orderBy = { salesCount: 'desc' };
        else if (query.tab === 'trending') orderBy = { ratingAvg: 'desc' };
        break;
    }

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          vendor: { select: { id: true, storeName: true, slug: true, ratingAvg: true } },
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' } },
          variants: { orderBy: [{ colorName: 'asc' }, { sizeLabel: 'asc' }] },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getProductBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        vendor: {
          select: {
            id: true,
            storeName: true,
            slug: true,
            ratingAvg: true,
            city: true,
            returnPolicy: true,
            shipOnTimePct: true,
            _count: { select: { followers: true } },
          },
        },
        category: { select: { id: true, name: true, slug: true } },
        sizeChart: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: [{ colorName: 'asc' }, { sizeLabel: 'asc' }] },
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { fullName: true, avatarUrl: true } } },
        },
      },
    });

    if (!product || product.status !== ProductStatus.published) {
      throw new NotFoundException('Product not found');
    }

    const [completeTheLook, related] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          status: ProductStatus.published,
          id: { not: product.id },
          vendorId: product.vendorId,
        },
        take: 4,
        include: {
          vendor: { select: { id: true, storeName: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' } },
          variants: true,
        },
      }),
      this.prisma.product.findMany({
        where: {
          status: ProductStatus.published,
          id: { not: product.id },
          categoryId: product.categoryId,
        },
        take: 6,
        include: {
          vendor: { select: { id: true, storeName: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' } },
          variants: true,
        },
      }),
    ]);

    const fitCounts = {
      runs_small: product.reviews.filter((r) => r.fitFeedback === FitFeedback.runs_small).length,
      true_to_size: product.reviews.filter((r) => r.fitFeedback === FitFeedback.true_to_size).length,
      runs_large: product.reviews.filter((r) => r.fitFeedback === FitFeedback.runs_large).length,
    };

    return {
      product,
      fitCounts,
      completeTheLook,
      related,
    };
  }

  async addReview(userId: string, productId: string, dto: CreateReviewDto) {
    const delivered = await this.prisma.orderItem.findFirst({
      where: {
        variant: { productId },
        subOrder: {
          fulfillmentStatus: 'delivered',
          order: { userId },
        },
      },
    });
    if (!delivered) {
      throw new BadRequestException('Only verified buyers with delivered orders can review this item');
    }

    const review = await this.prisma.review.create({
      data: {
        userId,
        productId,
        rating: dto.rating,
        fitFeedback: dto.fitFeedback,
        comment: dto.comment.trim(),
        photos: dto.photos ?? [],
        isVerified: true,
      },
      include: { user: { select: { fullName: true, avatarUrl: true } } },
    });

    const stats = await this.prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await this.prisma.product.update({
      where: { id: productId },
      data: {
        ratingAvg: stats._avg.rating ?? dto.rating,
        reviewCount: stats._count.id,
      },
    });

    return review;
  }
}

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Get active category tree' })
  getCategories() {
    return this.catalogService.getCategoryTree();
  }

  @Get('products')
  @ApiOperation({ summary: 'List products with faceted filtering and sorting' })
  listProducts(@Query() query: ProductFilterQuery) {
    return this.catalogService.listProducts(query);
  }

  @Get('products/:slug')
  @ApiOperation({ summary: 'Get full product detail by slug' })
  getProduct(@Param('slug') slug: string) {
    return this.catalogService.getProductBySlug(slug);
  }

  @Post('products/:id/reviews')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Submit verified product review with fit feedback' })
  addReview(
    @CurrentUser() user: AuthUser,
    @Param('id') productId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.catalogService.addReview(user.sub, productId, dto);
  }
}

@Module({
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
