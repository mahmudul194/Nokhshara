import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { PaymentMethod } from '@prisma/client';
import { CheckoutService } from '../src/checkout/checkout.module';
import { PaymentsService } from '../src/payments/payments.module';
import { VendorPortalService } from '../src/vendors/vendor-portal.module';
import { EscrowService } from '../src/payouts/escrow.module';

describe('Commerce Integrity: Concurrency, Webhooks, Cross-Vendor Isolation & Escrow', () => {
  it('allows only one buyer to succeed when multiple buyers target the last unit concurrently', async () => {
    // Shared in-memory row simulating PostgreSQL FOR UPDATE row lock
    const variantRow = { id: 'var-last-1', stock_qty: 1, reserved_qty: 0 };
    let lockChain = Promise.resolve();

    const prismaMock = {
      platformSetting: {
        findUnique: jest.fn().mockResolvedValue({ value: { defaultCommissionPct: 10, stripe: true } }),
      },
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) => {
        // Serialize transaction critical section like Postgres FOR UPDATE
        const prev = lockChain;
        let release!: () => void;
        lockChain = new Promise<void>((r) => {
          release = r;
        });
        await prev;
        try {
          const tx = {
            $queryRaw: jest.fn().mockResolvedValue([{ ...variantRow }]),
            productVariant: {
              findMany: jest.fn().mockResolvedValue([
                {
                  id: 'var-last-1',
                  sku: 'LINEN-M',
                  colorName: 'Alabaster',
                  colorHex: '#EDEAE2',
                  sizeLabel: 'M',
                  price: 3200,
                  salePrice: null,
                  product: {
                    id: 'p1',
                    title: 'Raw Linen Shirt',
                    vendorId: 'v1',
                    vendor: { id: 'v1', commissionPct: 10 },
                    images: [{ url: 'https://example.com/1.jpg' }],
                  },
                },
              ]),
              update: jest.fn().mockImplementation(async ({ data }: { data: { reservedQty?: { increment: number } } }) => {
                if (data.reservedQty?.increment) {
                  variantRow.reserved_qty += data.reservedQty.increment;
                }
                return variantRow;
              }),
            },
            order: {
              create: jest.fn().mockResolvedValue({
                id: 'ord-1',
                orderNumber: 'RSH-2026-999999',
                grandTotal: 3300,
                currency: 'BDT',
              }),
            },
            vendorSubOrder: { create: jest.fn().mockResolvedValue({}) },
            stockReservation: { create: jest.fn().mockResolvedValue({}) },
            cart: { findUnique: jest.fn().mockResolvedValue(null) },
          };
          return await cb(tx);
        } finally {
          release();
        }
      }),
    };

    const paymentsMock = {
      getProvider: jest.fn().mockReturnValue({
        createSession: jest.fn().mockResolvedValue({
          gateway: PaymentMethod.stripe,
          sessionId: 'sbx-1',
          redirectUrl: 'http://localhost:3000/checkout/success',
          mode: 'sandbox',
        }),
      }),
    };
    const notificationsMock = { sendOrderConfirmation: jest.fn() };

    const checkout = new CheckoutService(
      prismaMock as never,
      paymentsMock as never,
      notificationsMock as never,
    );

    const payload = {
      items: [{ variantId: 'var-last-1', quantity: 1 }],
      shippingAddress: {
        recipient: 'Buyer',
        phone: '+8801700000000',
        city: 'Dhaka',
        area: 'Banani',
        street: 'Road 11',
        postal: '1213',
      },
      guestEmail: 'buyer@rosher.store',
      deliveryTier: 'standard',
      paymentMethod: PaymentMethod.stripe,
    };

    const results = await Promise.allSettled([
      checkout.createSession(payload),
      checkout.createSession(payload),
      checkout.createSession(payload),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(2);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(BadRequestException);
  });

  it('ignores duplicate webhooks idempotently using gatewayTxId', async () => {
    const prismaMock = {
      payment: {
        findUnique: jest.fn().mockResolvedValue({ id: 'pay-existing', status: 'paid' }),
      },
    };
    const providerMock = {
      verifyWebhook: jest.fn().mockResolvedValue({
        valid: true,
        gatewayTxId: 'tx_duplicate_123',
        orderId: 'ord-1',
        amount: 3200,
        currency: 'BDT',
        rawPayload: {},
      }),
    };
    const payments = new PaymentsService(
      prismaMock as never,
      { sendOrderConfirmation: jest.fn() } as never,
      providerMock as never,
      providerMock as never,
      providerMock as never,
      providerMock as never,
      providerMock as never,
      providerMock as never,
    );

    const res = await payments.processWebhook('stripe', { 'x-webhook-signature': 'sandbox-valid-signature' }, undefined, {
      gatewayTxId: 'tx_duplicate_123',
      orderId: 'ord-1',
      amount: 3200,
    });

    expect(res).toEqual({ idempotent: true, paymentId: 'pay-existing', status: 'paid' });
  });

  it('blocks cross-vendor product modification and sub-order shipping', async () => {
    const prismaMock = {
      vendor: { findUnique: jest.fn().mockResolvedValue({ id: 'vendor-A' }) },
      product: { findUnique: jest.fn().mockResolvedValue({ id: 'prod-1', vendorId: 'vendor-B' }) },
      vendorSubOrder: { findUnique: jest.fn().mockResolvedValue({ id: 'sub-1', vendorId: 'vendor-B' }) },
    };

    const vendorPortal = new VendorPortalService(
      prismaMock as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    await expect(
      vendorPortal.updateProduct('user-A', 'prod-1', {} as never),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      vendorPortal.shipSubOrder('user-A', 'sub-1', { courierName: 'Pathao', trackingNo: 'PT-1' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('calculates commission and vendor net split accurately', () => {
    const escrow = new EscrowService({} as never);
    expect(escrow.calculateSplit(3200, 10)).toEqual({
      commissionAmount: 320,
      vendorNet: 2880,
    });
    expect(escrow.calculateSplit(3900, 12)).toEqual({
      commissionAmount: 468,
      vendorNet: 3432,
    });
  });
});
