import { Injectable } from '@nestjs/common';
import { PaymentMethod } from '@prisma/client';
import { createHmac, randomUUID } from 'crypto';
import Stripe from 'stripe';
import type {
  GatewaySessionInput,
  GatewaySessionResult,
  PaymentGatewayProvider,
  WebhookVerificationResult,
} from './payment-gateway.interface';

function buildSandboxSession(
  method: PaymentMethod,
  input: GatewaySessionInput,
): GatewaySessionResult {
  const sessionId = `${method}_sbx_${randomUUID().slice(0, 12)}`;
  return {
    gateway: method,
    sessionId,
    redirectUrl: `${input.successUrl}?orderNumber=${encodeURIComponent(input.orderNumber)}&gateway=${method}&tx=${sessionId}&sandbox=1`,
    mode: 'sandbox',
  };
}

function verifySandboxHmac(
  headers: Record<string, string | string[] | undefined>,
  rawBody: Buffer | undefined,
  body: Record<string, unknown>,
  secretEnvKey: string,
): boolean {
  const secret = process.env[secretEnvKey];
  const sig = headers['x-webhook-signature'] || headers['stripe-signature'];
  if (!secret || process.env.PAYMENT_MODE === 'sandbox') {
    // In sandbox mode, allow explicit test signature or valid HMAC if provided
    if (!sig) return false;
    if (sig === 'sandbox-valid-signature') return true;
  }
  if (!secret || !sig || typeof sig !== 'string') return false;
  const payload = rawBody ? rawBody.toString('utf8') : JSON.stringify(body);
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  return sig === expected;
}

@Injectable()
export class StripeProvider implements PaymentGatewayProvider {
  readonly method = PaymentMethod.stripe;
  private readonly stripe: Stripe | null;

  constructor() {
    const key = process.env.STRIPE_SECRET_KEY;
    this.stripe = key ? new Stripe(key) : null;
  }

  async createSession(input: GatewaySessionInput): Promise<GatewaySessionResult> {
    if (!this.stripe || process.env.PAYMENT_MODE === 'sandbox') {
      return buildSandboxSession(this.method, input);
    }

    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: input.customerEmail,
      line_items: [
        {
          price_data: {
            currency: input.currency.toLowerCase(),
            product_data: { name: `Nokshara Order ${input.orderNumber}` },
            unit_amount: Math.round(input.amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: { orderId: input.orderId, orderNumber: input.orderNumber },
      success_url: `${input.successUrl}?orderNumber=${encodeURIComponent(input.orderNumber)}`,
      cancel_url: input.cancelUrl,
    });

    return {
      gateway: this.method,
      sessionId: session.id,
      redirectUrl: session.url || input.successUrl,
      mode: 'live',
    };
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ): Promise<WebhookVerificationResult> {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    const sig = headers['stripe-signature'];
    if (this.stripe && webhookSecret && rawBody && typeof sig === 'string' && sig !== 'sandbox-valid-signature') {
      const event = this.stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
      const obj = event.data.object as unknown as Record<string, unknown>;
      const metadata = (obj.metadata as Record<string, string>) || {};
      return {
        valid: event.type === 'checkout.session.completed' || event.type === 'payment_intent.succeeded',
        gatewayTxId: String(obj.id || event.id),
        orderId: metadata.orderId || '',
        amount: Number(obj.amount_total || obj.amount || 0) / 100,
        currency: String(obj.currency || 'bdt').toUpperCase(),
        rawPayload: body,
      };
    }

    const valid = verifySandboxHmac(headers, rawBody, body, 'STRIPE_WEBHOOK_SECRET');
    return {
      valid,
      gatewayTxId: String(body.gatewayTxId || ''),
      orderId: String(body.orderId || ''),
      amount: Number(body.amount || 0),
      currency: String(body.currency || 'BDT').toUpperCase(),
      rawPayload: body,
    };
  }

  async refund(gatewayTxId: string, amount: number) {
    if (this.stripe && !gatewayTxId.includes('sbx')) {
      const ref = await this.stripe.refunds.create({
        payment_intent: gatewayTxId,
        amount: Math.round(amount * 100),
      });
      return { refunded: true, refundId: ref.id };
    }
    return { refunded: true, refundId: `re_sbx_${randomUUID().slice(0, 8)}` };
  }
}

@Injectable()
export class SslcommerzProvider implements PaymentGatewayProvider {
  readonly method = PaymentMethod.sslcommerz;

  async createSession(input: GatewaySessionInput): Promise<GatewaySessionResult> {
    return buildSandboxSession(this.method, input);
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ): Promise<WebhookVerificationResult> {
    const valid = verifySandboxHmac(headers, rawBody, body, 'SSLCOMMERZ_STORE_PASSWORD');
    return {
      valid,
      gatewayTxId: String(body.gatewayTxId || body.val_id || ''),
      orderId: String(body.orderId || body.value_a || ''),
      amount: Number(body.amount || 0),
      currency: String(body.currency || 'BDT').toUpperCase(),
      rawPayload: body,
    };
  }

  async refund() {
    return { refunded: true, refundId: `ssl_ref_${randomUUID().slice(0, 8)}` };
  }
}

@Injectable()
export class BkashProvider implements PaymentGatewayProvider {
  readonly method = PaymentMethod.bkash;

  async createSession(input: GatewaySessionInput): Promise<GatewaySessionResult> {
    return buildSandboxSession(this.method, input);
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ): Promise<WebhookVerificationResult> {
    const valid = verifySandboxHmac(headers, rawBody, body, 'BKASH_APP_SECRET');
    return {
      valid,
      gatewayTxId: String(body.gatewayTxId || body.trxID || ''),
      orderId: String(body.orderId || body.merchantInvoiceNumber || ''),
      amount: Number(body.amount || 0),
      currency: String(body.currency || 'BDT').toUpperCase(),
      rawPayload: body,
    };
  }

  async refund() {
    return { refunded: true, refundId: `bk_ref_${randomUUID().slice(0, 8)}` };
  }
}

@Injectable()
export class NagadProvider implements PaymentGatewayProvider {
  readonly method = PaymentMethod.nagad;

  async createSession(input: GatewaySessionInput): Promise<GatewaySessionResult> {
    return buildSandboxSession(this.method, input);
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ): Promise<WebhookVerificationResult> {
    const valid = verifySandboxHmac(headers, rawBody, body, 'NAGAD_PRIVATE_KEY');
    return {
      valid,
      gatewayTxId: String(body.gatewayTxId || body.issuerPaymentRefNo || ''),
      orderId: String(body.orderId || ''),
      amount: Number(body.amount || 0),
      currency: String(body.currency || 'BDT').toUpperCase(),
      rawPayload: body,
    };
  }

  async refund() {
    return { refunded: true, refundId: `ng_ref_${randomUUID().slice(0, 8)}` };
  }
}

@Injectable()
export class PaypalProvider implements PaymentGatewayProvider {
  readonly method = PaymentMethod.paypal;

  async createSession(input: GatewaySessionInput): Promise<GatewaySessionResult> {
    return buildSandboxSession(this.method, input);
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ): Promise<WebhookVerificationResult> {
    const valid = verifySandboxHmac(headers, rawBody, body, 'PAYPAL_CLIENT_SECRET');
    return {
      valid,
      gatewayTxId: String(body.gatewayTxId || ''),
      orderId: String(body.orderId || ''),
      amount: Number(body.amount || 0),
      currency: String(body.currency || 'USD').toUpperCase(),
      rawPayload: body,
    };
  }

  async refund() {
    return { refunded: true, refundId: `pp_ref_${randomUUID().slice(0, 8)}` };
  }
}

@Injectable()
export class CodProvider implements PaymentGatewayProvider {
  readonly method = PaymentMethod.cod;

  async createSession(input: GatewaySessionInput): Promise<GatewaySessionResult> {
    return {
      gateway: this.method,
      sessionId: `cod_${input.orderNumber}`,
      redirectUrl: `${input.successUrl}?orderNumber=${encodeURIComponent(input.orderNumber)}&gateway=cod`,
      mode: 'sandbox',
    };
  }

  async verifyWebhook(): Promise<WebhookVerificationResult> {
    return { valid: false, gatewayTxId: '', orderId: '', amount: 0, currency: 'BDT', rawPayload: {} };
  }

  async refund() {
    return { refunded: true, refundId: `cod_ref_${randomUUID().slice(0, 8)}` };
  }
}
