import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditModule } from './audit/audit.module';
import { MediaModule } from './media/media.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { VendorsCheckModule } from './vendors/vendors-check.module';
import { CatalogModule } from './catalog/catalog.module';
import { SearchModule } from './search/search.module';
import { VendorsPublicModule } from './vendors/vendors-public.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { OrdersTrackModule } from './orders/orders-track.module';
import { CartModule } from './cart/cart.module';
import { PaymentsModule } from './payments/payments.module';
import { CheckoutModule } from './checkout/checkout.module';
import { EscrowModule } from './payouts/escrow.module';
import { PdfModule } from './orders/pdf.module';
import { CustomerModule } from './customer/customer.module';
import { VendorPortalModule } from './vendors/vendor-portal.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    NotificationsModule,
    AuditModule,
    MediaModule,
    AuthModule,
    HealthModule,
    VendorsCheckModule,
    CatalogModule,
    SearchModule,
    VendorsPublicModule,
    CampaignsModule,
    OrdersTrackModule,
    CartModule,
    PaymentsModule,
    CheckoutModule,
    EscrowModule,
    PdfModule,
    CustomerModule,
    VendorPortalModule,
    AdminModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
