import { Controller, Get, Module } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.module';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  async check() {
    let db = 'unconfigured';
    if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('[PROJECT_REF]')) {
      try {
        await this.prisma.$queryRaw`SELECT 1`;
        db = 'connected';
      } catch {
        db = 'error';
      }
    }
    return {
      status: 'ok',
      db,
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  controllers: [HealthController],
})
export class HealthModule {}
