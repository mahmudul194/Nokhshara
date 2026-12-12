import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsString, Min, ValidateNested } from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';

class CartSyncItemDto {
  @IsString()
  variantId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

class SyncCartDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartSyncItemDto)
  items!: CartSyncItemDto[];
}

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateCart(userId: string) {
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    vendor: { select: { id: true, storeName: true, slug: true } },
                    images: { orderBy: { sortOrder: 'asc' }, take: 1 },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: {
                    include: {
                      vendor: { select: { id: true, storeName: true, slug: true } },
                      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
                    },
                  },
                },
              },
            },
          },
        },
      });
    }

    return {
      id: cart.id,
      items: cart.items.map((ci) => {
        const avail = Math.max(0, ci.variant.stockQty - ci.variant.reservedQty);
        return {
          variantId: ci.variantId,
          productId: ci.variant.product.id,
          productSlug: ci.variant.product.slug,
          title: ci.variant.product.title,
          vendorId: ci.variant.product.vendor.id,
          vendorName: ci.variant.product.vendor.storeName,
          vendorSlug: ci.variant.product.vendor.slug,
          colorName: ci.variant.colorName,
          colorHex: ci.variant.colorHex,
          sizeLabel: ci.variant.sizeLabel,
          unitPrice: Number(ci.variant.salePrice ?? ci.variant.price),
          maxStock: avail,
          imageUrl: ci.variant.product.images[0]?.url || '',
          quantity: Math.min(ci.quantity, Math.max(1, avail)),
        };
      }),
    };
  }

  async syncCart(userId: string, incoming: CartSyncItemDto[]) {
    const cart = await this.prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    for (const item of incoming) {
      const variant = await this.prisma.productVariant.findUnique({
        where: { id: item.variantId },
      });
      if (!variant) continue;
      const avail = Math.max(0, variant.stockQty - variant.reservedQty);
      if (avail <= 0) continue;

      const qty = Math.min(item.quantity, avail);
      await this.prisma.cartItem.upsert({
        where: { cartId_variantId: { cartId: cart.id, variantId: item.variantId } },
        update: { quantity: qty },
        create: { cartId: cart.id, variantId: item.variantId, quantity: qty },
      });
    }

    return this.getOrCreateCart(userId);
  }

  async upsertItem(userId: string, variantId: string, quantity: number) {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) throw new BadRequestException('Variant not found');
    const avail = Math.max(0, variant.stockQty - variant.reservedQty);
    if (avail <= 0) throw new BadRequestException('Variant is out of stock');

    const cart = await this.prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    const capped = Math.min(Math.max(1, quantity), avail);
    await this.prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
      update: { quantity: capped },
      create: { cartId: cart.id, variantId, quantity: capped },
    });

    return this.getOrCreateCart(userId);
  }

  async removeItem(userId: string, variantId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
    }
    return this.getOrCreateCart(userId);
  }
}

@ApiTags('cart')
@Controller('cart')
@UseGuards(JwtAuthGuard)
@ApiCookieAuth()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get authenticated user cart' })
  getCart(@CurrentUser() user: AuthUser) {
    return this.cartService.getOrCreateCart(user.sub);
  }

  @Post('sync')
  @ApiOperation({ summary: 'Merge guest cart into DB cart and re-verify prices and stock' })
  sync(@CurrentUser() user: AuthUser, @Body() dto: SyncCartDto) {
    return this.cartService.syncCart(user.sub, dto.items);
  }

  @Post('items')
  @ApiOperation({ summary: 'Add or update cart item' })
  addItem(@CurrentUser() user: AuthUser, @Body() dto: CartSyncItemDto) {
    return this.cartService.upsertItem(user.sub, dto.variantId, dto.quantity);
  }

  @Patch('items/:variantId')
  @ApiOperation({ summary: 'Update cart item quantity' })
  updateItem(
    @CurrentUser() user: AuthUser,
    @Param('variantId') variantId: string,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.upsertItem(user.sub, variantId, Number(quantity));
  }

  @Delete('items/:variantId')
  @ApiOperation({ summary: 'Remove cart item' })
  removeItem(@CurrentUser() user: AuthUser, @Param('variantId') variantId: string) {
    return this.cartService.removeItem(user.sub, variantId);
  }
}

@Module({
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
