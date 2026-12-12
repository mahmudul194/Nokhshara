'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface AdminOperationsResponse {
  orders: Array<{
    id: string;
    orderNumber: string;
    grandTotal: string;
    paymentMethod: string;
    paymentStatus: string;
    subOrders: Array<{ id: string; fulfillmentStatus: string; vendor: { storeName: string } }>;
  }>;
  ordersPagination: { page: number; totalPages: number };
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
  const [orderQ, setOrderQ] = useState('');
  const [orderStatus, setOrderStatus] = useState('all');
  const [auditAction, setAuditAction] = useState('');
  const [page, setPage] = useState(1);
  const [vatInput, setVatInput] = useState('');
  const [commDefaultInput, setCommDefaultInput] = useState('');
  const [codCapInput, setCodCapInput] = useState('');
  const [codFeeInput, setCodFeeInput] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data } = useQuery({
    queryKey: ['admin-operations', orderQ, orderStatus, auditAction, page],
    queryFn: () =>
      apiFetch<AdminOperationsResponse>(
        `/admin/operations?orderQ=${encodeURIComponent(orderQ)}&orderStatus=${orderStatus}&auditAction=${encodeURIComponent(auditAction)}&page=${page}`,
      ),
  });

  const gatewaysSetting = data?.settings.find((s) => s.key === 'gateways')?.value || {};
  const commerceSetting = data?.settings.find((s) => s.key === 'commerce')?.value || {};
  const couriersSetting = (commerceSetting.couriers as Record<string, boolean>) || {
    pathao: true,
    steadfast: true,
    redx: true,
    paperfly: false,
  };
  const codSetting = (gatewaysSetting.cod as Record<string, unknown>) || {};

  const toggleGateway = async (gwKey: string) => {
    try {
      const next =
        gwKey === 'cod'
          ? { ...gatewaysSetting, cod: { ...codSetting, enabled: codSetting.enabled === false } }
          : { ...gatewaysSetting, [gwKey]: gatewaysSetting[gwKey] === false };
      await apiFetch('/admin/settings/gateways', {
        method: 'PATCH',
        body: JSON.stringify({ value: next }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
      notify('success', `${gwKey.toUpperCase()} gateway updated`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const toggleCourier = async (courierKey: string) => {
    try {
      const nextCouriers = { ...couriersSetting, [courierKey]: !couriersSetting[courierKey] };
      await apiFetch('/admin/settings/commerce', {
        method: 'PATCH',
        body: JSON.stringify({ value: { ...commerceSetting, couriers: nextCouriers } }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
      notify('success', `${courierKey.toUpperCase()} courier updated`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Courier update failed');
    }
  };

  const toggleCodOtp = async () => {
    try {
      await apiFetch('/admin/settings/gateways', {
        method: 'PATCH',
        body: JSON.stringify({
          value: { ...gatewaysSetting, cod: { ...codSetting, requireOtp: !codSetting.requireOtp } },
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
      notify('success', 'COD OTP requirement updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'COD OTP update failed');
    }
  };

  const saveCommerceConfig = async () => {
    try {
      const nextCommerce = {
        ...commerceSetting,
        ...(vatInput ? { vatPct: Number(vatInput) } : {}),
        ...(commDefaultInput ? { defaultCommissionPct: Number(commDefaultInput) } : {}),
      };
      await apiFetch('/admin/settings/commerce', {
        method: 'PATCH',
        body: JSON.stringify({ value: nextCommerce }),
      });
      if (codCapInput || codFeeInput) {
        await apiFetch('/admin/settings/gateways', {
          method: 'PATCH',
          body: JSON.stringify({
            value: {
              ...gatewaysSetting,
              cod: {
                ...codSetting,
                ...(codCapInput ? { maxOrderCap: Number(codCapInput) } : {}),
                ...(codFeeInput ? { fee: Number(codFeeInput) } : {}),
              },
            },
          }),
        });
      }
      await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
      notify('success', 'Platform commerce, courier & COD settings saved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    }
  };

  const interveneSubOrder = async (subOrderId: string, status: string) => {
    try {
      await apiFetch(`/admin/sub-orders/${subOrderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
      notify('success', `Sub-order status changed to ${status}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Intervention failed');
    }
  };

  const resolveDispute = async (id: string, resolution: 'refund_buyer' | 'release_escrow') => {
    try {
      await apiFetch(`/admin/disputes/${id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ resolution }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-operations'] });
      notify('success', `Dispute resolved: ${resolution.replace('_', ' ')}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Resolution failed');
    }
  };

  return (
    <div className="space-y-12">
      <div className="border-b border-[#D2CFC5] pb-5">
        <p className="kicker text-[#1B3B2B]">OPERATIONS &amp; SECURITY</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
          Global Orders, Gateways &amp; Audit
        </h1>
      </div>

      {/* S1: Master Order Inspector */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="kicker text-[#4A4A48]">01 / Cross-Vendor Master Order Inspector</h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={orderQ}
              onChange={(e) => {
                setOrderQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search order #..."
              className="min-h-[44px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
            />
            <select
              value={orderStatus}
              onChange={(e) => {
                setOrderStatus(e.target.value);
                setPage(1);
              }}
              className="min-h-[44px] border border-[#D2CFC5] bg-white px-3 text-[15px]"
            >
              <option value="all">All Fulfillment</option>
              <option value="placed">Placed</option>
              <option value="packing">Packing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <DataTable headers={['Order', 'Method', 'Payment', 'Total', 'Sub-Order Intervention']}>
          {(data?.orders || []).map((o) => (
            <tr key={o.id}>
              <td className="font-medium">{o.orderNumber}</td>
              <td className="uppercase">{o.paymentMethod}</td>
              <td><Badge tone={o.paymentStatus === 'paid' ? 'sage' : 'amber'}>{o.paymentStatus}</Badge></td>
              <td><Price amount={o.grandTotal} /></td>
              <td>
                <div className="space-y-2">
                  {o.subOrders.map((s) => (
                    <div key={s.id} className="flex items-center gap-2 text-sm">
                      <span className="text-[#4A4A48]">{s.vendor.storeName}:</span>
                      <select
                        value={s.fulfillmentStatus}
                        onChange={(e) => interveneSubOrder(s.id, e.target.value)}
                        className="min-h-[40px] border border-[#D2CFC5] bg-white px-2 text-sm"
                      >
                        {['placed', 'confirmed', 'packing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        {data && data.ordersPagination.totalPages > 1 && (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.ordersPagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>

      {/* S2: Return / Refund Dispute Resolution */}
      <section className="space-y-4">
        <h2 className="kicker text-[#4A4A48]">02 / Return &amp; Dispute Resolution Panel</h2>
        <DataTable headers={['Buyer', 'Vendor', 'Item', 'Reason', 'Status', 'Resolution']}>
          {(data?.returns || []).map((r) => (
            <tr key={r.id}>
              <td>{r.user.fullName}</td>
              <td>{r.subOrder.vendor.storeName}</td>
              <td className="font-medium">{r.orderItem.titleSnapshot}</td>
              <td className="text-[#4A4A48]">{r.reason}</td>
              <td><Badge tone="amber">{r.status}</Badge></td>
              <td>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => resolveDispute(r.id, 'refund_buyer')}>
                    Refund Buyer
                  </Button>
                  <Button size="sm" onClick={() => resolveDispute(r.id, 'release_escrow')}>
                    Release Escrow
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S3: Gateway Toggles, COD Rules, Couriers & VAT */}
      <section className="border border-[#D2CFC5] bg-white p-6 space-y-6">
        <h2 className="kicker text-[#4A4A48]">03 / Payment Gateways, COD, Couriers &amp; VAT</h2>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
          {['stripe', 'sslcommerz', 'bkash', 'nagad', 'paypal', 'cod'].map((gw) => {
            const enabled = gw === 'cod' ? codSetting.enabled !== false : gatewaysSetting[gw] !== false;
            return (
              <button
                key={gw}
                type="button"
                onClick={() => toggleGateway(gw)}
                className={`min-h-[68px] border p-4 text-left cursor-pointer ${
                  enabled ? 'border-[#1B5E20] bg-[#E8F2E9]' : 'border-[#D2CFC5] bg-[#F5F4F0]'
                }`}
              >
                <p className="text-sm font-semibold uppercase">{gw}</p>
                <p className="text-sm mt-1">{enabled ? 'Active' : 'Disabled'}</p>
              </button>
            );
          })}
        </div>

        <div className="space-y-3 border-t border-[#D2CFC5] pt-5">
          <p className="kicker text-[#1B3B2B]">Courier Partners</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['pathao', 'steadfast', 'redx', 'paperfly'].map((c) => {
              const active = Boolean(couriersSetting[c]);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCourier(c)}
                  className={`min-h-[52px] border px-4 flex items-center justify-between text-sm font-medium uppercase cursor-pointer ${
                    active ? 'border-[#1B3B2B] bg-[#F5F4F0]' : 'border-[#D2CFC5] bg-white text-[#686865]'
                  }`}
                >
                  <span>{c}</span>
                  <span>{active ? 'Enabled' : 'Off'}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end border-t border-[#D2CFC5] pt-5">
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">COD Max Cap (BDT)</label>
            <input
              type="number"
              placeholder={String(codSetting.maxOrderCap ?? 15000)}
              value={codCapInput}
              onChange={(e) => setCodCapInput(e.target.value)}
              className="min-h-[48px] w-full border border-[#D2CFC5] px-4 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">COD Fee (BDT)</label>
            <input
              type="number"
              placeholder={String(codSetting.fee ?? 20)}
              value={codFeeInput}
              onChange={(e) => setCodFeeInput(e.target.value)}
              className="min-h-[48px] w-full border border-[#D2CFC5] px-4 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Platform VAT %</label>
            <input
              type="number"
              placeholder={String(commerceSetting.vatPct ?? 0)}
              value={vatInput}
              onChange={(e) => setVatInput(e.target.value)}
              className="min-h-[48px] w-full border border-[#D2CFC5] px-4 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Default Commission %</label>
            <input
              type="number"
              placeholder={String(commerceSetting.defaultCommissionPct ?? 10)}
              value={commDefaultInput}
              onChange={(e) => setCommDefaultInput(e.target.value)}
              className="min-h-[48px] w-full border border-[#D2CFC5] px-4 text-base"
            />
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={toggleCodOtp}
              className="min-h-[44px] border border-[#D2CFC5] px-3 text-xs font-semibold uppercase cursor-pointer"
            >
              COD OTP: {codSetting.requireOtp ? 'Required' : 'Optional'}
            </button>
            <Button onClick={saveCommerceConfig}>Save Rules</Button>
          </div>
        </div>
      </section>

      {/* S4: Immutable Admin Audit Log */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="kicker text-[#4A4A48]">04 / Immutable Admin Audit Log</h2>
          <input
            type="text"
            value={auditAction}
            onChange={(e) => setAuditAction(e.target.value)}
            placeholder="Filter by action..."
            className="min-h-[44px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
          />
        </div>
        <DataTable headers={['Timestamp', 'Actor', 'Action', 'Entity']}>
          {(data?.auditLogs || []).map((log) => (
            <tr key={log.id}>
              <td className="text-[#686865]">{new Date(log.createdAt).toLocaleString()}</td>
              <td>{log.actor.email}</td>
              <td className="font-medium">{log.action}</td>
              <td className="text-[#4A4A48]">{log.entityType}</td>
            </tr>
          ))}
        </DataTable>
      </section>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
