import { PaymentMethod } from '@prisma/client';

export interface GatewaySessionInput {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}

export interface GatewaySessionResult {
  gateway: PaymentMethod;
  sessionId: string;
  redirectUrl: string;
  mode: 'sandbox' | 'live';
}

export interface WebhookVerificationResult {
  valid: boolean;
  gatewayTxId: string;
  orderId: string;
  amount: number;
  currency: string;
  rawPayload: Record<string, unknown>;
}

export interface PaymentGatewayProvider {
  readonly method: PaymentMethod;
  createSession(input: GatewaySessionInput): Promise<GatewaySessionResult>;
  verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer | undefined,
    body: Record<string, unknown>,
  ): Promise<WebhookVerificationResult>;
  refund(gatewayTxId: string, amount: number): Promise<{ refunded: boolean; refundId: string }>;
}
