import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FulfillmentStatus, ReturnRequestType, TicketStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { PdfModule, PdfService } from '../orders/pdf.module';

class CreateReturnDto {
  @IsString()
  subOrderId!: string;

  @IsString()
  orderItemId!: string;

  @IsEnum(ReturnRequestType)
  requestType!: ReturnRequestType;

  @IsOptional()
  @IsString()
  targetVariantId?: string;

  @IsString()
  reason!: string;

  @IsOptional()
  @IsArray()
  photoUrls?: string[];
}

class AddressDto {
  @IsString()
  label!: string;

  @IsString()
  recipient!: string;

  @IsString()
  phone!: string;

  @IsString()
  city!: string;

  @IsString()
  area!: string;

  @IsString()
  street!: string;

  @IsString()
  postal!: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

class UpdateProfileDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  preferredSizes?: Record<string, string>;

  @IsOptional()
  notificationPrefs?: Record<string, boolean>;
}

class ChangePasswordDto {
  @IsString()
  currentPassword!: string;

  @IsString()
  @MinLength(8)
  newPassword!: string;
}

class CreateTicketDto {
  @IsOptional()
  @IsString()
  orderId?: string;

  @IsString()
  subject!: string;

  @IsString()
  message!: string;

  @IsOptional()
  @IsArray()
  attachments?: string[];
}

@Injectable()
export class CustomerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pdfService: PdfService,
  ) {}

  async getOverview(userId: string) {
    const [user, totalOrders, activeShipments, wishlistCount, defaultAddress, recentOrders] =
      await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { fullName: true, email: true, phone: true, avatarUrl: true, preferredSizes: true },
        }),
        this.prisma.order.count({ where: { userId } }),
        this.prisma.vendorSubOrder.count({
          where: {
            order: { userId },
            fulfillmentStatus: {
              in: [FulfillmentStatus.placed, FulfillmentStatus.confirmed, FulfillmentStatus.packing, FulfillmentStatus.shipped, FulfillmentStatus.out_for_delivery],
            },
          },
        }),
        this.prisma.wishlistItem.count({ where: { userId } }),
        this.prisma.address.findFirst({ where: { userId, isDefault: true } }),
        this.prisma.order.findMany({
          where: { userId },
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            subOrders: {
              include: { vendor: { select: { storeName: true } } },
            },
          },
        }),
      ]);

    const profileFields = [user?.fullName, user?.phone, user?.avatarUrl, defaultAddress].filter(Boolean).length;
    const profileCompletionPct = Math.min(100, Math.round((profileFields / 4) * 100));

    return {
      user,
      profileCompletionPct,
      kpis: {
        totalOrders,
        activeShipments,
        wishlistCount,
        storeCredit: 0,
      },
      defaultAddress,
      recentOrders,
    };
  }

  async listOrders(userId: string, status?: string, q?: string, page = 1) {
    const limit = 10;
    const skip = (Math.max(1, page) - 1) * limit;

    const where: Record<string, unknown> = { userId };
    if (status && status !== 'all') {
      if (status === 'pending_payment') {
        where.paymentStatus = 'pending';
      } else if (status === 'processing') {
        where.subOrders = { some: { fulfillmentStatus: { in: ['placed', 'confirmed', 'packing'] } } };
      } else if (status === 'shipped') {
        where.subOrders = { some: { fulfillmentStatus: { in: ['shipped', 'out_for_delivery'] } } };
      } else if (status === 'delivered') {
        where.subOrders = { some: { fulfillmentStatus: 'delivered' } };
      } else if (status === 'cancelled') {
        where.subOrders = { some: { fulfillmentStatus: { in: ['cancelled', 'returned'] } } };
      }
    }
    if (q) {
      where.OR = [
        { orderNumber: { contains: q, mode: 'insensitive' } },
        { subOrders: { some: { items: { some: { titleSnapshot: { contains: q, mode: 'insensitive' } } } } } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          subOrders: {
            include: {
              vendor: { select: { storeName: true, slug: true } },
              items: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { items, pagination: { page, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  async getOrderDetail(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { OR: [{ id: orderId }, { orderNumber: orderId }] },
      include: {
        subOrders: {
          include: {
            vendor: { select: { id: true, storeName: true, slug: true } },
            items: {
              include: {
                variant: {
                  include: {
                    product: {
                      include: { variants: true },
                    },
                  },
                },
              },
            },
            returnsExchanges: true,
          },
        },
      },
    });

    if (!order || order.userId !== userId) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async getInvoicePdf(userId: string, orderId: string): Promise<Buffer> {
    const order = await this.getOrderDetail(userId, orderId);
    return this.pdfService.generateOrderInvoice({
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotal: Number(order.subtotal),
      discountTotal: Number(order.discountTotal),
      shippingTotal: Number(order.shippingTotal),
      grandTotal: Number(order.grandTotal),
      shippingSnapshot: order.shippingSnapshot as Record<string, string>,
      subOrders: order.subOrders.map((so) => ({
        vendor: so.vendor,
        items: so.items.map((it) => ({
          titleSnapshot: it.titleSnapshot,
          skuSnapshot: it.skuSnapshot,
          color: it.color,
          size: it.size,
          qty: it.qty,
          unitPrice: Number(it.unitPrice),
        })),
      })),
    });
  }

  async createReturnRequest(userId: string, orderId: string, dto: CreateReturnDto) {
    const subOrder = await this.prisma.vendorSubOrder.findUnique({
      where: { id: dto.subOrderId },
      include: { order: true, items: true },
    });
    if (!subOrder || subOrder.orderId !== orderId || subOrder.order.userId !== userId) {
      throw new ForbiddenException('Order access denied');
    }
    if (subOrder.fulfillmentStatus !== FulfillmentStatus.delivered) {
      throw new BadRequestException('Returns and exchanges are available only after delivery');
    }

    const deliveredRef = subOrder.deliveredAt || subOrder.updatedAt;
    const daysSinceDelivery = (Date.now() - deliveredRef.getTime()) / (1000 * 3600 * 24);
    if (daysSinceDelivery > 14) {
      throw new BadRequestException('14-day return and size-exchange window has expired');
    }

    if (dto.requestType === ReturnRequestType.size_exchange) {
      if (!dto.targetVariantId) {
        throw new BadRequestException('Target size variant is required for size exchange');
      }
      const target = await this.prisma.productVariant.findUnique({ where: { id: dto.targetVariantId } });
      if (!target || target.stockQty - target.reservedQty <= 0) {
        throw new BadRequestException('Selected replacement size is out of stock');
      }
    }

    return this.prisma.returnExchange.create({
      data: {
        subOrderId: dto.subOrderId,
        orderItemId: dto.orderItemId,
        userId,
        requestType: dto.requestType,
        targetVariantId: dto.targetVariantId || null,
        reason: dto.reason.trim(),
        photoUrls: dto.photoUrls ?? [],
      },
    });
  }

  async getWishlist(userId: string) {
    return this.prisma.wishlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          include: {
            vendor: { select: { id: true, storeName: true, slug: true } },
            images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            variants: true,
          },
        },
      },
    });
  }

  async toggleWishlist(userId: string, productId: string) {
    const existing = await this.prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existing) {
      await this.prisma.wishlistItem.delete({ where: { id: existing.id } });
      return { saved: false };
    }
    await this.prisma.wishlistItem.create({ data: { userId, productId } });
    return { saved: true };
  }

  async clearOutOfStockWishlist(userId: string) {
    const items = await this.getWishlist(userId);
    const oosIds = items
      .filter((w) => w.product.variants.every((v) => v.stockQty - v.reservedQty <= 0))
      .map((w) => w.id);
    if (oosIds.length > 0) {
      await this.prisma.wishlistItem.deleteMany({ where: { id: { in: oosIds } } });
    }
    return { removed: oosIds.length };
  }

  async listAddresses(userId: string) {
    return this.prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
  }

  async createAddress(userId: string, dto: AddressDto) {
    if (dto.isDefault) {
      await this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return this.prisma.address.create({ data: { userId, ...dto, isDefault: Boolean(dto.isDefault) } });
  }

  async updateAddress(userId: string, id: string, dto: Partial<AddressDto>) {
    const addr = await this.prisma.address.findUnique({ where: { id } });
    if (!addr || addr.userId !== userId) throw new NotFoundException('Address not found');
    if (dto.isDefault) {
      await this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return this.prisma.address.update({ where: { id }, data: dto });
  }

  async deleteAddress(userId: string, id: string) {
    const addr = await this.prisma.address.findUnique({ where: { id } });
    if (!addr || addr.userId !== userId) throw new NotFoundException('Address not found');
    await this.prisma.address.delete({ where: { id } });
    return { deleted: true };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.fullName ? { fullName: dto.fullName.trim() } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone || null } : {}),
        ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
        ...(dto.preferredSizes ? { preferredSizes: dto.preferredSizes as object } : {}),
        ...(dto.notificationPrefs ? { notificationPrefs: dto.notificationPrefs as object } : {}),
      },
      select: { id: true, fullName: true, email: true, phone: true, avatarUrl: true, preferredSizes: true, notificationPrefs: true },
    });
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) throw new BadRequestException('Password login is not enabled for this account');
    const valid = await argon2.verify(user.passwordHash, dto.currentPassword);
    if (!valid) throw new BadRequestException('Current password is incorrect');
    const passwordHash = await argon2.hash(dto.newPassword);
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });
    return { updated: true };
  }

  async listSessions(userId: string) {
    const [sessions, oauth] = await Promise.all([
      this.prisma.refreshToken.findMany({
        where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: 'desc' },
        select: { id: true, deviceInfo: true, ipAddress: true, createdAt: true },
      }),
      this.prisma.oAuthAccount.findMany({
        where: { userId },
        select: { provider: true, createdAt: true },
      }),
    ]);
    return { sessions, connectedAccounts: oauth };
  }

  async deactivateAccount(userId: string) {
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { isActive: false } }),
      this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    return { deactivated: true };
  }

  async listTickets(userId: string, status?: string) {
    return this.prisma.supportTicket.findMany({
      where: {
        userId,
        ...(status && status !== 'all' ? { status: status as TicketStatus } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        order: { select: { orderNumber: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { sender: { select: { fullName: true, role: true } } },
        },
      },
    });
  }

  async createTicket(userId: string, dto: CreateTicketDto) {
    return this.prisma.supportTicket.create({
      data: {
        userId,
        orderId: dto.orderId || null,
        subject: dto.subject.trim(),
        messages: {
          create: {
            senderId: userId,
            body: dto.message.trim(),
            attachments: dto.attachments ?? [],
          },
        },
      },
      include: {
        messages: { include: { sender: { select: { fullName: true, role: true } } } },
      },
    });
  }

  async replyTicket(userId: string, ticketId: string, body: string, attachments?: string[]) {
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!ticket || ticket.userId !== userId) throw new ForbiddenException('Ticket access denied');
    const msg = await this.prisma.supportMessage.create({
      data: { ticketId, senderId: userId, body: body.trim(), attachments: attachments ?? [] },
      include: { sender: { select: { fullName: true, role: true } } },
    });
    await this.prisma.supportTicket.update({ where: { id: ticketId }, data: { updatedAt: new Date() } });
    return msg;
  }
}

@ApiTags('customer')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiCookieAuth()
export class CustomerController {
  constructor(private readonly service: CustomerService) {}

  @Get('customer/overview')
  overview(@CurrentUser() user: AuthUser) {
    return this.service.getOverview(user.sub);
  }

  @Get('customer/orders')
  orders(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: string,
    @Query('q') q?: string,
    @Query('page') page?: string,
  ) {
    return this.service.listOrders(user.sub, status, q, Number(page || 1));
  }

  @Get('customer/orders/:id')
  orderDetail(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.getOrderDetail(user.sub, id);
  }

  @Get('orders/:id/invoice')
  @ApiOperation({ summary: 'Download PDF tax invoice for customer order' })
  async downloadInvoice(@CurrentUser() user: AuthUser, @Param('id') id: string, @Res() res: Response) {
    const pdf = await this.service.getInvoicePdf(user.sub, id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${id.slice(0, 8)}.pdf"`,
    });
    res.send(pdf);
  }

  @Post('orders/:id/return')
  @ApiOperation({ summary: 'Submit 14-day return or size-exchange request' })
  requestReturn(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: CreateReturnDto) {
    return this.service.createReturnRequest(user.sub, id, dto);
  }

  @Get('customer/wishlist')
  wishlist(@CurrentUser() user: AuthUser) {
    return this.service.getWishlist(user.sub);
  }

  @Post('customer/wishlist/toggle')
  toggleWishlist(@CurrentUser() user: AuthUser, @Body('productId') productId: string) {
    return this.service.toggleWishlist(user.sub, productId);
  }

  @Post('customer/wishlist/clear-oos')
  clearOos(@CurrentUser() user: AuthUser) {
    return this.service.clearOutOfStockWishlist(user.sub);
  }

  @Get('customer/addresses')
  addresses(@CurrentUser() user: AuthUser) {
    return this.service.listAddresses(user.sub);
  }

  @Post('customer/addresses')
  createAddress(@CurrentUser() user: AuthUser, @Body() dto: AddressDto) {
    return this.service.createAddress(user.sub, dto);
  }

  @Patch('customer/addresses/:id')
  updateAddress(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: Partial<AddressDto>) {
    return this.service.updateAddress(user.sub, id, dto);
  }

  @Delete('customer/addresses/:id')
  deleteAddress(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.deleteAddress(user.sub, id);
  }

  @Patch('customer/profile')
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.service.updateProfile(user.sub, dto);
  }

  @Post('customer/change-password')
  changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.service.changePassword(user.sub, dto);
  }

  @Get('customer/sessions')
  sessions(@CurrentUser() user: AuthUser) {
    return this.service.listSessions(user.sub);
  }

  @Post('customer/deactivate')
  deactivate(@CurrentUser() user: AuthUser) {
    return this.service.deactivateAccount(user.sub);
  }

  @Get('customer/support')
  tickets(@CurrentUser() user: AuthUser, @Query('status') status?: string) {
    return this.service.listTickets(user.sub, status);
  }

  @Post('customer/support')
  createTicket(@CurrentUser() user: AuthUser, @Body() dto: CreateTicketDto) {
    return this.service.createTicket(user.sub, dto);
  }

  @Post('customer/support/:id/messages')
  replyTicket(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('body') body: string,
    @Body('attachments') attachments?: string[],
  ) {
    return this.service.replyTicket(user.sub, id, body, attachments);
  }
}

@Module({
  imports: [PdfModule],
  controllers: [CustomerController],
  providers: [CustomerService],
})
export class CustomerModule {}
