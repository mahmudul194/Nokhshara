'use client';

import { use, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { apiFetch, getApiBase } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Price } from '@/components/ui/Price';

interface OrderDetailResponse {
  id: string;
  orderNumber: string;
  createdAt: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: string;
  discountTotal: string;
  shippingTotal: string;
  grandTotal: string;
  subOrders: Array<{
    id: string;
    fulfillmentStatus: string;
    courierName?: string | null;
    trackingNo?: string | null;
    vendor: { storeName: string; slug: string };
    items: Array<{
      id: string;
      variantId: string;
      titleSnapshot: string;
      skuSnapshot: string;
      size: string;
      color: string;
      qty: number;
      unitPrice: string;
      variant: {
        product: {
          variants: Array<{ id: string; colorName: string; sizeLabel: string; stockQty: number; reservedQty: number }>;
        };
      };
    }>;
    returnsExchanges: Array<{ id: string; requestType: string; status: string; reason: string }>;
  }>;
}

export default function CustomerOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['customer-order-detail', id],
    queryFn: () => apiFetch<OrderDetailResponse>(`/customer/orders/${id}`),
  });

  const [returnDrawer, setReturnDrawer] = useState<{
    subOrderId: string;
    orderItemId: string;
    variants: Array<{ id: string; colorName: string; sizeLabel: string; stockQty: number; reservedQty: number }>;
  } | null>(null);
  const [requestType, setRequestType] = useState<'return' | 'size_exchange'>('size_exchange');
  const [targetVariantId, setTargetVariantId] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleReturnSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!returnDrawer || !order) return;
    setError('');
    setSubmitting(true);
    try {
      await apiFetch(`/orders/${order.id}/return`, {
        method: 'POST',
        body: JSON.stringify({
          subOrderId: returnDrawer.subOrderId,
          orderItemId: returnDrawer.orderItemId,
          requestType,
          targetVariantId: requestType === 'size_exchange' ? targetVariantId : undefined,
          reason,
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['customer-order-detail', id] });
      setReturnDrawer(null);
      setReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || !order) {
    return <div className="py-12 text-sm text-[#686865]">Loading order details...</div>;
  }

  return (
    <div className="space-y-8">
      {/* S1: Header + PDF Invoice CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D2CFC5] bg-white p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-semibold text-[#111111]">{order.orderNumber}</h1>
            <Badge tone="bronze">{order.paymentMethod.toUpperCase()}</Badge>
            <Badge tone={order.paymentStatus === 'paid' ? 'sage' : 'amber'}>{order.paymentStatus}</Badge>
          </div>
          <p className="text-xs text-[#686865]">Placed {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <a
          href={`${getApiBase()}/orders/${order.id}/invoice`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-2 border border-[#D2CFC5] bg-white px-4 text-xs font-medium text-[#111111] hover:border-[#111111]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download PDF Tax Invoice</span>
        </a>
      </div>

      {/* S2 & S3: Vendor Sub-Order Cards + Itemized Table */}
      {order.subOrders.map((sub) => (
        <div key={sub.id} className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D2CFC5] pb-4">
            <div>
              <p className="kicker text-[#1B3B2B]">Sold by {sub.vendor.storeName}</p>
              <p className="text-xs text-[#4A4A48] mt-1">
                Status: <span className="font-medium uppercase text-[#111111]">{sub.fulfillmentStatus}</span>
                {sub.trackingNo && ` • ${sub.courierName}: ${sub.trackingNo}`}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#D2CFC5]">
            {sub.items.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-[#111111]">{item.titleSnapshot}</p>
                  <p className="text-xs text-[#686865]">
                    SKU: {item.skuSnapshot} &bull; {item.color} / {item.size} &bull; Qty: {item.qty}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <Price amount={Number(item.unitPrice) * item.qty} />
                  {sub.fulfillmentStatus === 'delivered' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const vars = item.variant?.product?.variants || [];
                        setTargetVariantId(vars[0]?.id || '');
                        setReturnDrawer({ subOrderId: sub.id, orderItemId: item.id, variants: vars });
                      }}
                    >
                      Return / Exchange
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {sub.returnsExchanges.length > 0 && (
            <div className="border-t border-[#D2CFC5] pt-3 space-y-1">
              {sub.returnsExchanges.map((r) => (
                <p key={r.id} className="text-xs text-[#8D4E00]">
                  {r.requestType.replace('_', ' ').toUpperCase()} ({r.status}): {r.reason}
                </p>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Payment Summary */}
      <div className="border border-[#D2CFC5] bg-white p-6 space-y-2 text-sm max-w-md ml-auto">
        <div className="flex justify-between">
          <span className="text-[#4A4A48]">Subtotal</span>
          <Price amount={order.subtotal} />
        </div>
        <div className="flex justify-between">
          <span className="text-[#4A4A48]">Shipping</span>
          <Price amount={order.shippingTotal} />
        </div>
        <div className="flex justify-between font-semibold border-t border-[#D2CFC5] pt-2">
          <span>Grand Total</span>
          <Price amount={order.grandTotal} className="text-base" />
        </div>
      </div>

      {/* S4: Return / Size-Exchange Request Drawer */}
      <Drawer
        open={Boolean(returnDrawer)}
        onClose={() => setReturnDrawer(null)}
        title="Return or Size Exchange (14-Day Window)"
      >
        <form onSubmit={handleReturnSubmit} className="space-y-4">
          {error && <div className="border border-[#B71C1C] bg-[#FFF1F2] p-3 text-xs text-[#B71C1C]">{error}</div>}
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Request Type</label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value as 'return' | 'size_exchange')}
              className="h-10 w-full border border-[#D2CFC5] bg-white px-3 text-sm"
            >
              <option value="size_exchange">Size Exchange (S -&gt; M)</option>
              <option value="return">Return for Refund</option>
            </select>
          </div>

          {requestType === 'size_exchange' && returnDrawer && (
            <div className="space-y-1.5">
              <label className="kicker text-[#4A4A48]">Target Replacement Size</label>
              <select
                value={targetVariantId}
                onChange={(e) => setTargetVariantId(e.target.value)}
                className="h-10 w-full border border-[#D2CFC5] bg-white px-3 text-sm"
              >
                {returnDrawer.variants.map((v) => (
                  <option key={v.id} value={v.id} disabled={v.stockQty - v.reservedQty <= 0}>
                    {v.colorName} / Size {v.sizeLabel} ({v.stockQty - v.reservedQty} available)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Reason</label>
            <textarea
              rows={4}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe fit or garment issue..."
              className="w-full border border-[#D2CFC5] bg-white p-3 text-sm"
            />
          </div>

          <Button type="submit" loading={submitting} className="w-full">
            Submit Request
          </Button>
        </form>
      </Drawer>
    </div>
  );
}
