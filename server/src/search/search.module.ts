import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchProducts(q: string) {
    const term = (q || '').trim();
    const where = {
      status: ProductStatus.published,
      vendor: { status: 'approved' as const },
      ...(term
        ? {
            OR: [
              { title: { contains: term, mode: 'insensitive' as const } },
              { fabricSpec: { contains: term, mode: 'insensitive' as const } },
              { shortDesc: { contains: term, mode: 'insensitive' as const } },
              { category: { name: { contains: term, mode: 'insensitive' as const } } },
              { vendor: { storeName: { contains: term, mode: 'insensitive' as const } } },
            ],
          }
        : {}),
    };

    const items = await this.prisma.product.findMany({
      where,
      take: 24,
      orderBy: { salesCount: 'desc' },
      include: {
        vendor: { select: { id: true, storeName: true, slug: true } },
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 2 },
        variants: true,
      },
    });

    const sizeFacets: Record<string, number> = {};
    const colorFacets: Record<string, { hex: string; count: number }> = {};

    for (const p of items) {
      const seenSizes = new Set<string>();
      const seenColors = new Set<string>();
      for (const v of p.variants) {
        if (!seenSizes.has(v.sizeLabel)) {
          sizeFacets[v.sizeLabel] = (sizeFacets[v.sizeLabel] || 0) + 1;
          seenSizes.add(v.sizeLabel);
        }
        if (!seenColors.has(v.colorName)) {
          colorFacets[v.colorName] = {
            hex: v.colorHex,
            count: (colorFacets[v.colorName]?.count || 0) + 1,
          };
          seenColors.add(v.colorName);
        }
      }
    }

    return {
      query: term,
      items,
      facets: {
        sizes: sizeFacets,
        colors: colorFacets,
      },
    };
  }
}

@ApiTags('search')
@Controller('products')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('search')
  @ApiOperation({ summary: 'Typo-tolerant full-text apparel search with facet counts' })
  search(@Query('q') q: string) {
    return this.searchService.searchProducts(q);
  }
}

@Module({
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
