'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Printer } from 'lucide-react';
import { apiFetch, getApiBase } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';
import { Tabs } from '@/components/ui/Tabs';

interface SubOrderRow {
  id: string;
  subTotal: string;
  vendorNet: string;
  fulfillmentStatus: string;
  courierName?: string | null;
  trackingNo?: string | null;
  order: {
    orderNumber: string;
    paymentMethod: string;
    shippingSnapshot: { city?: string; recipient?: string; street?: string; area?: string };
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

  const { data: orders = [] } = useQuery({
    queryKey: ['vendor-orders', status],
    queryFn: () => apiFetch<SubOrderRow[]>(`/vendor/orders?status=${status}`),
  });

  const handleShip = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    await apiFetch(`/vendor/orders/${activeOrder.id}/ship`, {
      method: 'POST',
      body: JSON.stringify({ courierName, trackingNo }),
    });
    await queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
    setActiveOrder(null);
    setTrackingNo('');
  };

  const handleReturnDecision = async (returnId: string, decision: 'approved' | 'rejected') => {
    await apiFetch(`/vendor/returns/${returnId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: decision }),
    });
    await queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E7E5DF] pb-4">
        <p className="kicker text-[#8C6239]">FULFILLMENT</p>
        <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">Orders &amp; Labels</h1>
      </div>

      <Tabs
        activeId={status}
        onChange={setStatus}
        layoutId="vendor-orders-tabs"
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'placed', label: 'New' },
          { id: 'confirmed', label: 'Confirmed' },
          { id: 'packing', label: 'Packing' },
          { id: 'shipped', label: 'Shipped' },
          { id: 'delivered', label: 'Delivered' },
        ]}
      />

      <DataTable headers={['Order', 'Buyer City', 'Items', 'Net Earnings', 'Payment', 'Status', 'Action']}>
        {orders.map((o) => (
          <tr key={o.id}>
            <td className="px-4 py-3 font-medium text-[#141416]">{o.order.orderNumber}</td>
            <td className="px-4 py-3 text-[#52525B]">{o.order.shippingSnapshot?.city || 'Dhaka'}</td>
            <td className="px-4 py-3 text-xs text-[#52525B]">
              {o.items.map((i) => `${i.qty}x ${i.titleSnapshot} (${i.size})`).join(', ')}
            </td>
            <td className="px-4 py-3"><Price amount={o.vendorNet} /></td>
            <td className="px-4 py-3 uppercase text-xs">{o.order.paymentMethod}</td>
            <td className="px-4 py-3">
              <Badge tone={o.fulfillmentStatus === 'delivered' ? 'sage' : 'amber'}>
                {o.fulfillmentStatus}
              </Badge>
            </td>
            <td className="px-4 py-3">
              <Button size="sm" variant="outline" onClick={() => setActiveOrder(o)}>
                Manage
              </Button>
            </td>
          </tr>
        ))}
      </DataTable>

      <Drawer open={Boolean(activeOrder)} onClose={() => setActiveOrder(null)} title={`Sub-Order ${activeOrder?.order.orderNumber || ''}`}>
        {activeOrder && (
          <div className="space-y-6">
            <a
              href={`${getApiBase()}/vendor/orders/${activeOrder.id}/label`}
              target="_blank"
              rel="noreferrer"
              className="flex h-10 items-center justify-center gap-2 border border-[#E7E5DF] bg-white text-xs font-medium text-[#141416] hover:border-[#141416]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Packing Slip &amp; Shipping Label PDF</span>
            </a>

            <form onSubmit={handleShip} className="space-y-4 border-t border-[#E7E5DF] pt-4">
              <p className="kicker text-[#52525B]">Dispatch &amp; Tracking</p>
              <Input label="Courier Name" value={courierName} onChange={(e) => setCourierName(e.target.value)} required />
              <Input label="Tracking ID" value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} placeholder="SF-882910" required />
              <Button type="submit" className="w-full">Mark Shipped &amp; Notify Buyer</Button>
            </form>

            {activeOrder.returnsExchanges.length > 0 && (
              <div className="space-y-3 border-t border-[#E7E5DF] pt-4">
                <p className="kicker text-[#9F1239]">Return / Exchange Requests</p>
                {activeOrder.returnsExchanges.map((r) => (
                  <div key={r.id} className="border border-[#E7E5DF] bg-white p-3 space-y-2 text-xs">
                    <p className="font-medium uppercase">{r.requestType} ({r.status})</p>
                    <p className="text-[#52525B]">{r.reason}</p>
                    {r.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleReturnDecision(r.id, 'approved')}>Approve</Button>
                        <Button size="sm" variant="danger" onClick={() => handleReturnDecision(r.id, 'rejected')}>Reject</Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
