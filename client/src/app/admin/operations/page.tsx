'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';

interface AdminOperationsResponse {
  orders: Array<{
    id: string;
    orderNumber: string;
    grandTotal: string;
    paymentMethod: string;
    paymentStatus: string;
    subOrders: Array<{ id: string; fulfillmentStatus: string; vendor: { storeName: string } }>;
  }>;
  returns: Array<{
    id: string;
    requestType: string;
    reason: string;
    status: string;
    user: { fullName: string };
    orderItem: { titleSnapshot: string };
    subOrder: { vendor: { storeName: string } };
  }>;
  settings: Array<{ key: string; value: Record<string, unknown> }>;
  auditLogs: Array<{ id: string; action: string; entityType: string; createdAt: string; actor: { email: string } }>;
}

export default function AdminOperationsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-operations'],
    queryFn: () => apiFetch<AdminOperationsResponse>('/admin/operations'),
  });

  const gatewaysSetting = data?.settings.find((s) => s.key === 'gateways')?.value || {};

  const toggleGateway = async (gwKey: string) => {
    const next = { ...gatewaysSetting, [gwKey]: !gatewaysSetting[gwKey] };
    await apiFetch('/admin/settings/gateways', {
      method: 'PATCH',
      body: JSON.stringify({ value: next }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
  };

  const resolveDispute = async (id: string, resolution: 'refund_buyer' | 'release_escrow') => {
    await apiFetch(`/admin/disputes/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ resolution }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E7E5DF] pb-4">
        <p className="kicker text-[#8C6239]">OPERATIONS &amp; SECURITY</p>
        <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">
          Global Orders, Gateways &amp; Audit
        </h1>
      </div>

      {/* S1: Master Order Inspector */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">01 / Cross-Vendor Master Order Inspector</h2>
        <DataTable headers={['Order', 'Method', 'Payment', 'Total', 'Sub-Orders']}>
          {(data?.orders || []).map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3 font-medium">{o.orderNumber}</td>
              <td className="px-4 py-3 uppercase text-xs">{o.paymentMethod}</td>
              <td className="px-4 py-3"><Badge tone={o.paymentStatus === 'paid' ? 'sage' : 'amber'}>{o.paymentStatus}</Badge></td>
              <td className="px-4 py-3"><Price amount={o.grandTotal} /></td>
              <td className="px-4 py-3 text-xs text-[#52525B]">
                {o.subOrders.map((s) => `${s.vendor.storeName}: ${s.fulfillmentStatus}`).join(' | ')}
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S2: Return / Refund Dispute Resolution */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">02 / Return &amp; Dispute Resolution Panel</h2>
        <DataTable headers={['Buyer', 'Vendor', 'Item', 'Reason', 'Status', 'Resolution']}>
          {(data?.returns || []).map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 text-xs">{r.user.fullName}</td>
              <td className="px-4 py-3 text-xs">{r.subOrder.vendor.storeName}</td>
              <td className="px-4 py-3 text-xs font-medium">{r.orderItem.titleSnapshot}</td>
              <td className="px-4 py-3 text-xs text-[#52525B]">{r.reason}</td>
              <td className="px-4 py-3"><Badge tone="amber">{r.status}</Badge></td>
              <td className="px-4 py-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => resolveDispute(r.id, 'refund_buyer')}>
                  Refund Buyer
                </Button>
                <Button size="sm" onClick={() => resolveDispute(r.id, 'release_escrow')}>
                  Release Escrow
                </Button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S3: Gateway Toggles */}
      <section className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#52525B]">03 / Payment Gateway &amp; Shipping Config</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {['stripe', 'sslcommerz', 'bkash', 'nagad', 'paypal'].map((gw) => {
            const enabled = gatewaysSetting[gw] !== false;
            return (
              <button
                key={gw}
                type="button"
                onClick={() => toggleGateway(gw)}
                className={`border p-4 text-left ${enabled ? 'border-[#166534] bg-[#F0FDF4]' : 'border-[#E7E5DF] bg-[#FAF9F6]'}`}
              >
                <p className="text-xs font-semibold uppercase">{gw}</p>
                <p className="text-[11px] mt-1">{enabled ? 'Active' : 'Disabled'}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* S4: Immutable Admin Audit Log */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">04 / Immutable Admin Audit Log</h2>
        <DataTable headers={['Timestamp', 'Actor', 'Action', 'Entity']}>
          {(data?.auditLogs || []).map((log) => (
            <tr key={log.id}>
              <td className="px-4 py-2.5 text-xs text-[#71717A]">{new Date(log.createdAt).toLocaleString()}</td>
              <td className="px-4 py-2.5 text-xs">{log.actor.email}</td>
              <td className="px-4 py-2.5 text-xs font-medium">{log.action}</td>
              <td className="px-4 py-2.5 text-xs text-[#52525B]">{log.entityType}</td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  );
}
