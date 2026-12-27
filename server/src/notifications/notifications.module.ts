import { Global, Injectable, Logger, Module } from '@nestjs/common';
import { Resend } from 'resend';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly resend: Resend | null;
  private readonly fromAddress: string;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.fromAddress = process.env.EMAIL_FROM || 'Nokshara <noreply@nokshara.store>';
  }

  async sendEmail(payload: EmailPayload): Promise<{ sent: boolean; id?: string }> {
    if (!this.resend) {
      this.logger.log(`[SANDBOX EMAIL] To=${payload.to} Subject="${payload.subject}"`);
      return { sent: true, id: `sandbox-${Date.now()}` };
    }

    try {
      const result = await this.resend.emails.send({
        from: this.fromAddress,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });
      return { sent: true, id: result.data?.id };
    } catch (error) {
      this.logger.error(`Failed to send email to ${payload.to}`, error);
      return { sent: false };
    }
  }

  async sendOtpEmail(to: string, code: string, purpose: string): Promise<void> {
    await this.sendEmail({
      to,
      subject: `Your Nokshara verification code: ${code}`,
      html: `<div style="font-family:Inter,sans-serif;color:#141416;max-width:480px;margin:0 auto;padding:32px;background:#FAF9F6;border:1px solid #E7E5DF;">
        <p style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#8C6239;margin:0 0 12px;">Nokshara Verification</p>
        <h2 style="margin:0 0 16px;font-weight:600;">Verification Code (${purpose})</h2>
        <p style="font-size:28px;letter-spacing:0.25em;font-weight:700;margin:16px 0;color:#141416;">${code}</p>
        <p style="color:#52525B;font-size:13px;">This code expires in 10 minutes. Do not share it with anyone.</p>
      </div>`,
    });
  }

  async sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
    await this.sendEmail({
      to,
      subject: 'Reset your Nokshara password',
      html: `<div style="font-family:Inter,sans-serif;color:#141416;max-width:480px;margin:0 auto;padding:32px;background:#FAF9F6;border:1px solid #E7E5DF;">
        <p style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#8C6239;margin:0 0 12px;">Account Security</p>
        <h2 style="margin:0 0 16px;font-weight:600;">Reset your password</h2>
        <p style="color:#52525B;font-size:14px;line-height:1.6;">Click below to set a new password. This single-use link expires in 30 minutes.</p>
        <a href="${resetUrl}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#141416;color:#FFFFFF;text-decoration:none;font-size:13px;">Reset Password</a>
      </div>`,
    });
  }

  async sendOrderConfirmation(to: string, orderNumber: string, totalFormatted: string): Promise<void> {
    await this.sendEmail({
      to,
      subject: `Order Confirmed — ${orderNumber}`,
      html: `<div style="font-family:Inter,sans-serif;color:#141416;max-width:520px;margin:0 auto;padding:32px;background:#FAF9F6;border:1px solid #E7E5DF;">
        <p style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#8C6239;margin:0 0 12px;">Order Confirmation</p>
        <h2 style="margin:0 0 12px;">Thank you for your order</h2>
        <p style="color:#52525B;font-size:14px;">Order <strong>${orderNumber}</strong> has been confirmed for <strong>${totalFormatted}</strong>.</p>
      </div>`,
    });
  }

  async sendShipmentNotification(to: string, orderNumber: string, courier: string, trackingNo: string): Promise<void> {
    await this.sendEmail({
      to,
      subject: `Your order ${orderNumber} has shipped`,
      html: `<div style="font-family:Inter,sans-serif;color:#141416;max-width:520px;margin:0 auto;padding:32px;background:#FAF9F6;border:1px solid #E7E5DF;">
        <p style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#8C6239;margin:0 0 12px;">Dispatch Update</p>
        <h2 style="margin:0 0 12px;">Your package is on the way</h2>
        <p style="color:#52525B;font-size:14px;">Order <strong>${orderNumber}</strong> shipped via <strong>${courier}</strong>. Tracking ID: <strong>${trackingNo}</strong>.</p>
      </div>`,
    });
  }

  async sendWelcomeNewsletterEmail(
    to: string,
    name: string | undefined,
    couponCode: string,
    minSpendNote = 'Valid on orders over BDT 1,500.',
  ): Promise<void> {
    const safeName = (name || '').trim().replace(/[&<>"']/g, '');
    const greeting = safeName ? `Welcome to Nokshara, ${safeName}` : 'Welcome to Nokshara';
    const safeCode = couponCode.replace(/[&<>"']/g, '');
    const safeNote = minSpendNote.replace(/[&<>"']/g, '');
    await this.sendEmail({
      to,
      subject: `Your Nokshara welcome code: ${safeCode}`,
      html: `<div style="font-family:Inter,sans-serif;color:#141416;max-width:520px;margin:0 auto;padding:36px;background:#F5F4F0;border:1px solid #D2CFC5;">
        <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#C84B31;margin:0 0 12px;">New Member Offer</p>
        <h2 style="margin:0 0 12px;font-weight:600;color:#111111;">${greeting}</h2>
        <p style="color:#4A4A48;font-size:15px;line-height:1.6;margin:0 0 20px;">Thank you for joining the archive. Use the code below at checkout to unlock your welcome discount.</p>
        <div style="background:#FFFFFF;border:1px dashed #1B3B2B;padding:18px;text-align:center;margin:0 0 20px;">
          <p style="margin:0;font-size:26px;letter-spacing:0.18em;font-weight:700;color:#1B3B2B;">${safeCode}</p>
        </div>
        <p style="color:#62625E;font-size:13px;margin:0;">${safeNote}</p>
      </div>`,
    });
  }
}

@Global()
@Module({
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
