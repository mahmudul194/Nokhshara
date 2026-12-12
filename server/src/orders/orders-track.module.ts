import { Controller, Get, Module, NotFoundException, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.module';

@ApiTags('orders')
@Controller('orders')
export class OrdersTrackController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('track')
  @ApiOperation({ summary: 'Public order tracking lookup by orderNumber and email/phone' })
  async track(@Query('orderNumber') orderNumber: string, @Query('contact') contact: string) {
    if (!orderNumber || !contact) {
      throw new NotFoundException('Order number and email/phone are required');
    }

    const order = await this.prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: {
        user: { select: { email: true, phone: true } },
        subOrders: {
          include: {
            vendor: { select: { storeName: true, slug: true } },
            items: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const cleanContact = contact.trim().toLowerCase();
    const matchesEmail =
      order.guestEmail?.toLowerCase() === cleanContact ||
      order.user?.email.toLowerCase() === cleanContact;
    const matchesPhone =
      order.guestPhone === contact.trim() || order.user?.phone === contact.trim();

    if (!matchesEmail && !matchesPhone) {
      throw new NotFoundException('Order not found for provided contact');
    }

    return {
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      grandTotal: order.grandTotal,
      subOrders: order.subOrders,
    };
  }
}

@Module({
  controllers: [OrdersTrackController],
})
export class OrdersTrackModule {}
