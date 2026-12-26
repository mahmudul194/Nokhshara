'use client';

import { use, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, RotateCcw } from 'lucide-react';
import { apiFetch, getApiBase } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatusPill,
} from '@/components/admin/AdminUI';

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
      imageSnapshot?: string | null;
      skuSnapshot: string;
      size: string;
      color: string;
      qty: number;
      unitPrice: string;
      variant: {
        product: {
          variants: Array<{
            id: string;
            colorName: string;
            sizeLabel: string;
            stockQty: number;
            reservedQty: number;
          }>;
        };
      };
    }>;
    returnsExchanges: Array<{ id: string; requestType: string; status: string; reason: string }>;
  }>;
}

const TIMELINE_STEPS = ['pending', 'confirmed', 'packing', 'shipped', 'delivered'];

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
    title: string;
    variants: Array<{ id: string; colorName: string; sizeLabel: string; stockQty: number; reservedQty: number }>;
  } | null>(null);
  const [requestType, setRequestType] = useState<'return' | 'size_exchange'>('size_exchange');
  const [targetVariantId, setTargetVariantId] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const handleReturnSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!returnDrawer || !order) return;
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
      setToast({ id: String(Date.now()), tone: 'success', text: 'Request submitted successfully' });
    } catch (err) {
      setToast({
        id: String(Date.now()),
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit request',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || !order) {
    return (
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-10 text-center text-[14px] text-[#7A7A75]">
        Loading order details...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#62625E] hover:text-[#111111]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to orders
      </Link>

      <PageHeader
        title={`Order #${order.orderNumber}`}
        description={`Placed on ${new Date(order.createdAt).toLocaleDateString()} · ${order.paymentMethod.toUpperCase()}`}
        actions={
          <>
            <StatusPill status={order.paymentStatus} />
            <a
              href={`${getApiBase()}/orders/${order.id}/invoice`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[13px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
            >
              <Download className="h-4 w-4" />
              Invoice PDF
            </a>
          </>
        }
      />

      {/* Seller Packages */}
      <div className="space-y-5">
        {order.subOrders.map((so) => {
          const stepIndex = TIMELINE_STEPS.indexOf(so.fulfillmentStatus.toLowerCase());
          return (
            <div key={so.id} className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
              <div className="px-6 py-4 border-b border-[#EFECE5] flex flex-wrap items-center justify-between gap-3 bg-[#FAFAF8]">
                <div>
                  <p className="text-[15px] font-semibold text-[#111111]">Sold by {so.vendor.storeName}</p>
                  {(so.courierName || so.trackingNo) && (
                    <p className="text-[12px] text-[#62625E] mt-0.5">
                      {so.courierName || 'Courier'} {so.trackingNo ? `· Tracking: ${so.trackingNo}` : ''}
                    </p>
                  )}
                </div>
                <StatusPill status={so.fulfillmentStatus} />
              </div>

              {/* Delivery Timeline */}
              {stepIndex >= 0 && (
                <div className="px-6 py-4 border-b border-[#EFECE5]">
                  <div className="grid grid-cols-5 gap-2">
                    {TIMELINE_STEPS.map((step, i) => (
                      <div key={step} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            i <= stepIndex ? 'bg-[#1B3B2B]' : 'bg-[#ECEBE6]'
                          }`}
                        />
                        <p
                          className={`text-[11px] capitalize ${
                            i <= stepIndex ? 'font-medium text-[#111111]' : 'text-[#9A9A94]'
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Items */}
              <div className="divide-y divide-[#EFECE5]">
                {so.items.map((item) => (
                  <div key={item.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="h-16 w-12 rounded-lg overflow-hidden border border-[#E6E5E0] bg-[#F4F3EE] shrink-0">
                        {item.imageSnapshot && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageSnapshot} alt={item.titleSnapshot} className="h-full w-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-[#111111] truncate">{item.titleSnapshot}</p>
                        <p className="text-[12px] text-[#62625E] mt-0.5">
                          Size {item.size} &middot; {item.color} &middot; Qty {item.qty}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <Price amount={item.unitPrice} className="text-[14px] font-semibold tabular-nums" />
                      <AdminButton
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setReturnDrawer({
                            subOrderId: so.id,
                            orderItemId: item.id,
                            title: item.titleSnapshot,
                            variants: item.variant?.product?.variants || [],
                          });
                          setTargetVariantId(item.variant?.product?.variants?.[0]?.id || '');
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Return / Exchange
                      </AdminButton>
                    </div>
                  </div>
                ))}
              </div>

              {so.returnsExchanges?.length > 0 && (
                <div className="px-6 py-3 bg-[#FFFBEB] border-t border-[#FDE68A] space-y-1">
                  {so.returnsExchanges.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-[13px]">
                      <span className="text-[#92400E] capitalize">
                        {r.requestType.replace(/_/g, ' ')}: {r.reason}
                      </span>
                      <StatusPill status={r.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Price Summary */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 max-w-sm ml-auto space-y-2 text-[14px]">
        <div className="flex justify-between text-[#62625E]">
          <span>Subtotal</span>
          <Price amount={order.subtotal} />
        </div>
        <div className="flex justify-between text-[#62625E]">
          <span>Discount</span>
          <span>-<Price amount={order.discountTotal} /></span>
        </div>
        <div className="flex justify-between text-[#62625E]">
          <span>Shipping</span>
          <Price amount={order.shippingTotal} />
        </div>
        <div className="flex justify-between border-t border-[#E6E5E0] pt-3 font-semibold text-[#111111] text-[16px]">
          <span>Total</span>
          <Price amount={order.grandTotal} />
        </div>
      </div>

      {/* Return / Exchange Slide-Over */}
      <SlideOver
        open={Boolean(returnDrawer)}
        onClose={() => setReturnDrawer(null)}
        title="Return or Exchange Item"
        subtitle={returnDrawer?.title}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setReturnDrawer(null)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="return-form" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </AdminButton>
          </>
        }
      >
        <form id="return-form" onSubmit={handleReturnSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'size_exchange', label: 'Size Exchange' },
              { id: 'return', label: 'Return & Refund' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRequestType(opt.id as 'return' | 'size_exchange')}
                className={`h-11 rounded-lg border text-[14px] font-medium cursor-pointer ${
                  requestType === opt.id
                    ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                    : 'border-[#D9D8D2] bg-white text-[#111111]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {requestType === 'size_exchange' && (returnDrawer?.variants?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Choose Replacement Size</label>
              <select
                value={targetVariantId}
                onChange={(e) => setTargetVariantId(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
              >
                {returnDrawer?.variants.map((v) => (
                  <option key={v.id} value={v.id} disabled={v.stockQty - v.reservedQty <= 0}>
                    {v.colorName} — {v.sizeLabel} ({Math.max(0, v.stockQty - v.reservedQty)} left)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Reason *</label>
            <textarea
              required
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Runs slightly small, would like size L instead."
              className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
            />
          </div>
        </form>
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
