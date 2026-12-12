import { Injectable, Module } from '@nestjs/common';
import PDFDocument from 'pdfkit';

@Injectable()
export class PdfService {
  async generateOrderInvoice(order: {
    orderNumber: string;
    createdAt: Date;
    paymentMethod: string;
    paymentStatus: string;
    subtotal: number;
    discountTotal: number;
    shippingTotal: number;
    grandTotal: number;
    shippingSnapshot: Record<string, string>;
    subOrders: Array<{
      vendor: { storeName: string };
      items: Array<{ titleSnapshot: string; skuSnapshot: string; color: string; size: string; qty: number; unitPrice: number }>;
    }>;
  }): Promise<Buffer> {
    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 48 });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      doc.fontSize(18).text('NOKSHARA — TAX INVOICE', { align: 'left' });
      doc.moveDown(0.5);
      doc.fontSize(10).text(`Order Number: ${order.orderNumber}`);
      doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`);
      doc.text(`Payment: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus})`);
      doc.moveDown(1);

      const ship = order.shippingSnapshot || {};
      doc.fontSize(11).text('Ship To:');
      doc.fontSize(10).text(`${ship.recipient || ''} | ${ship.phone || ''}`);
      doc.text(`${ship.street || ''}, ${ship.area || ''}, ${ship.city || ''} ${ship.postal || ''}`);
      doc.moveDown(1);

      for (const sub of order.subOrders) {
        doc.fontSize(11).text(`Seller: ${sub.vendor.storeName}`);
        for (const item of sub.items) {
          doc
            .fontSize(9.5)
            .text(
              `  - ${item.titleSnapshot} [${item.skuSnapshot}] (${item.color} / ${item.size}) x${item.qty}  —  BDT ${(item.unitPrice * item.qty).toLocaleString()}`,
            );
        }
        doc.moveDown(0.5);
      }

      doc.moveDown(1);
      doc.fontSize(10).text(`Subtotal: BDT ${order.subtotal.toLocaleString()}`);
      doc.text(`Discount: -BDT ${order.discountTotal.toLocaleString()}`);
      doc.text(`Shipping: BDT ${order.shippingTotal.toLocaleString()}`);
      doc.fontSize(12).text(`Grand Total: BDT ${order.grandTotal.toLocaleString()}`);

      doc.end();
    });
  }

  async generateShippingLabel(subOrder: {
    id: string;
    orderNumber: string;
    vendorName: string;
    courierName?: string | null;
    trackingNo?: string | null;
    shippingSnapshot: Record<string, string>;
    items: Array<{ titleSnapshot: string; skuSnapshot: string; color: string; size: string; qty: number }>;
  }): Promise<Buffer> {
    return new Promise((resolve) => {
      const doc = new PDFDocument({ size: 'A5', margin: 32 });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      doc.fontSize(14).text('NOKSHARA DISPATCH LABEL');
      doc.fontSize(9).text(`Order: ${subOrder.orderNumber}  |  Sub-Order: ${subOrder.id.slice(0, 8)}`);
      doc.text(`From: ${subOrder.vendorName}`);
      doc.text(`Courier: ${subOrder.courierName || 'Pending'}  |  Tracking: ${subOrder.trackingNo || 'N/A'}`);
      doc.moveDown(0.8);

      const ship = subOrder.shippingSnapshot || {};
      doc.fontSize(11).text(`TO: ${ship.recipient || ''}`);
      doc.fontSize(10).text(`${ship.phone || ''}`);
      doc.text(`${ship.street || ''}, ${ship.area || ''}, ${ship.city || ''} ${ship.postal || ''}`);
      doc.moveDown(1);

      doc.fontSize(10).text('PACKING SLIP:');
      for (const it of subOrder.items) {
        doc.fontSize(9).text(`[ ] ${it.qty}x ${it.titleSnapshot} (${it.color} / ${it.size}) — ${it.skuSnapshot}`);
      }

      doc.end();
    });
  }
}

@Module({
  providers: [PdfService],
  exports: [PdfService],
})
export class PdfModule {}
