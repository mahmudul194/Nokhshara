import { Controller, Get, Module, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.module';

@ApiTags('vendors')
@Controller('vendors')
export class VendorsCheckController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('check-slug')
  @ApiOperation({ summary: 'Check if a vendor store slug is available' })
  async checkSlug(@Query('slug') slug: string) {
    const clean = (slug || '').trim().toLowerCase();
    if (!clean || !/^[a-z0-9-]+$/.test(clean)) {
      return { available: false, reason: 'Invalid slug format' };
    }
    const existing = await this.prisma.vendor.findUnique({
      where: { slug: clean },
      select: { id: true },
    });
    return { available: !existing };
  }
}

@Module({
  controllers: [VendorsCheckController],
})
export class VendorsCheckModule {}
