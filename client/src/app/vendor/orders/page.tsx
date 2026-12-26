'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Printer, Truck } from 'lucide-react';
import { apiFetch, getApiBase } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface SubOrderRow {
  id: string;
  subTotal: string;
  commissionAmount?: string;
  vendorNet: string;
  fulfillmentStatus: string;
  courierName?: string | null;
  trackingNo?: string | null;
  createdAt?: string;
  order: {
    orderNumber: string;
    paymentMethod: string;
    createdAt?: string;
    shippingSnapshot: {
      city?: string;
      recipient?: string;
      phone?: string;
      street?: string;
      area?: string;
    };
  };
  items: Array<{ id: string; titleSnapshot: string; color: string; size: string; qty: number }>;
  returnsExchanges: Array<{ id: string; requestType: string; status: string; reason: string }>;
}

export default function VendorOrdersPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('all');
  const [activeOrder, setActiveOrder] = useState<SubOrderRow | null>(null);
  const [courierName, setCourierName] = useState('Steadfast');
  const [trackingNo, setTrackingNo] = useState('');
  const [nextStatus, setNextStatus] = useState('packing');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['vendor-orders', status],
    queryFn: () => apiFetch<SubOrderRow[]>(`/vendor/orders?status=${status}`),
  });

  const showToast = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const openManage = (o: SubOrderRow) => {
    setActiveOrder(o);
    setCourierName(o.courierName || 'Steadfast');
    setTrackingNo(o.trackingNo || '');
    setNextStatus(o.fulfillmentStatus);
  };

  const handleShip = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    setSubmitting(true);
    try {
      await apiFetch(`/vendor/orders/${activeOrder.id}/ship`, {
        method: 'POST',
        body: JSON.stringify({ courierName, trackingNo }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview-badge'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview'] });
      showToast('success', `Order #${activeOrder.order.orderNumber} marked as shipped.`);
      setActiveOrder(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to ship order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setSubmitting(true);
    try {
      await apiFetch(`/vendor/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview-badge'] });
      showToast('success', `Order status updated to ${newStatus}.`);
      setActiveOrder(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnDecision = async (returnId: string, decision: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/vendor/returns/${returnId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: decision }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview-badge'] });
      showToast('success', `Return request ${decision}.`);
      setActiveOrder(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update return.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders & Shipping"
        description="Pack items, download shipping labels, add courier tracking, and track delivery status."
      />

      <TabBar
        active={status}
        onChange={setStatus}
        tabs={[
          { id: 'all', label: 'All Orders' },
          { id: 'placed', label: 'New' },
          { id: 'confirmed', label: 'Confirmed' },
          { id: 'packing', label: 'Packing' },
          { id: 'shipped', label: 'Shipped' },
          { id: 'delivered', label: 'Delivered' },
        ]}
      />

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Destination</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Your Net</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDE8]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#62625E]">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#62625E]">
                    No orders found in this tab.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const hasPendingReturn = o.returnsExchanges.some((r) => r.status === 'pending');
                  return (
                    <tr key={o.id} className="h-16 hover:bg-[#FAFAF8]">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[#111111] whitespace-nowrap">
                          #{o.order.orderNumber}
                        </p>
                        {o.trackingNo && (
                          <p className="text-[12px] text-[#62625E] whitespace-nowrap">
                            {o.courierName}: {o.trackingNo}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3 text-[#3F3F3C] whitespace-nowrap">
                        {o.order.shippingSnapshot?.city || 'Dhaka'}
                      </td>
                      <td className="px-5 py-3 text-[13px] text-[#52524E] min-w-[200px]">
                        {o.items.map((i) => `${i.qty}x ${i.titleSnapshot} (${i.size})`).join(', ')}
                      </td>
                      <td className="px-5 py-3 font-medium tabular-nums whitespace-nowrap">
                        <Price amount={o.vendorNet} />
                      </td>
                      <td className="px-5 py-3 uppercase text-[12px] font-medium text-[#52524E]">
                        {o.order.paymentMethod}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <StatusPill status={o.fulfillmentStatus} />
                          {hasPendingReturn && <StatusPill status="pending" label="Return" />}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={`${getApiBase()}/vendor/orders/${o.id}/label`}
                            target="_blank"
                            rel="noreferrer"
                            title="Download PDF Shipping Label"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D8D2] bg-white text-[#3F3F3C] hover:bg-[#F7F7F5]"
                          >
                            <Printer className="h-4 w-4" />
                          </a>
                          <AdminButton size="sm" variant="secondary" onClick={() => openManage(o)}>
                            Manage
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <SlideOver
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        title={activeOrder ? `Order #${activeOrder.order.orderNumber}` : ''}
        subtitle={activeOrder?.order.shippingSnapshot?.city || 'Delivery Details'}
      >
        {activeOrder && (
          <div className="space-y-6">
            <a
              href={`${getApiBase()}/vendor/orders/${activeOrder.id}/label`}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#D9D8D2] bg-[#FAFAF8] text-[14px] font-medium text-[#111111] hover:bg-[#F0EFEA]"
            >
              <Printer className="h-4 w-4" />
              <span>Download Packing Slip &amp; Shipping Label PDF</span>
            </a>

            {/* Summary */}
            <div className="rounded-xl border border-[#E6E5E0] bg-[#FAFAF8] p-4 space-y-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#62625E]">Recipient</span>
                <span className="font-medium text-[#111111]">
                  {activeOrder.order.shippingSnapshot?.recipient || 'Customer'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#62625E] shrink-0">Address</span>
                <span className="text-right text-[#3F3F3C]">
                  {[
                    activeOrder.order.shippingSnapshot?.street,
                    activeOrder.order.shippingSnapshot?.area,
                    activeOrder.order.shippingSnapshot?.city,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'Dhaka'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6E5E0]">
                <span className="text-[#62625E]">Gross Subtotal</span>
                <span className="tabular-nums">
                  <Price amount={activeOrder.subTotal} />
                </span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Your Net Payout</span>
                <span className="tabular-nums text-[#166534]">
                  <Price amount={activeOrder.vendorNet} />
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#62625E]">
                Items to Pack
              </p>
              <div className="divide-y divide-[#EEEDE8] rounded-xl border border-[#E6E5E0] bg-white">
                {activeOrder.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between px-4 py-3 text-[14px]">
                    <div>
                      <p className="font-medium text-[#111111]">{item.titleSnapshot}</p>
                      <p className="text-[12px] text-[#62625E]">
                        {item.color} · Size {item.size}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums">x{item.qty}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Status Update */}
            <div className="space-y-3 border-t border-[#E6E5E0] pt-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#62625E]">
                Update Status
              </p>
              <div className="flex items-center gap-2">
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="h-10 flex-1 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
                >
                  <option value="placed">New (Placed)</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="packing">Packing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                </select>
                <AdminButton
                  type="button"
                  variant="secondary"
                  disabled={submitting || nextStatus === activeOrder.fulfillmentStatus}
                  onClick={() => handleStatusUpdate(activeOrder.id, nextStatus)}
                >
                  Save
                </AdminButton>
              </div>
            </div>

            {/* Ship Form */}
            <form onSubmit={handleShip} className="space-y-4 border-t border-[#E6E5E0] pt-5">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#1B3B2B]" />
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#62625E]">
                  Dispatch &amp; Tracking
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[#3F3F3C]">Courier Service</label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="Steadfast, Pathao, RedX..."
                  required
                  className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[#3F3F3C]">Tracking Number</label>
                <input
                  type="text"
                  value={trackingNo}
                  onChange={(e) => setTrackingNo(e.target.value)}
                  placeholder="e.g. SF-882910"
                  required
                  className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>
              <AdminButton type="submit" disabled={submitting} className="w-full h-11">
                {submitting ? 'Updating...' : 'Mark Shipped & Notify Customer'}
              </AdminButton>
            </form>

            {/* Return Requests inside this order */}
            {activeOrder.returnsExchanges.length > 0 && (
              <div className="space-y-3 border-t border-[#E6E5E0] pt-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#9F1239]">
                  Return / Exchange Requests
                </p>
                {activeOrder.returnsExchanges.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2]/60 p-4 space-y-2.5 text-[14px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold capitalize">{r.requestType.replace(/_/g, ' ')}</span>
                      <StatusPill status={r.status} />
                    </div>
                    <p className="text-[#52524E] text-[13px]">{r.reason}</p>
                    {r.status === 'pending' && (
                      <div className="flex gap-2 pt-1">
                        <AdminButton size="sm" onClick={() => handleReturnDecision(r.id, 'approved')}>
                          Approve
                        </AdminButton>
                        <AdminButton size="sm" variant="danger" onClick={() => handleReturnDecision(r.id, 'rejected')}>
                          Reject
                        </AdminButton>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
