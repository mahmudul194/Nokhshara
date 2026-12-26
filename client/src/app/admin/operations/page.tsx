'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { AdminButton, AdminToast, PageHeader, StatusPill, TabBar } from '@/components/admin/AdminUI';

interface SettingsPayload {
  settings: Array<{ key: string; value: Record<string, unknown> }>;
  auditLogs: Array<{ id: string; action: string; entityType: string; createdAt: string; actor: { email: string } }>;
}

const GATEWAYS = [
  { key: 'stripe', label: 'Stripe (Cards)' },
  { key: 'sslcommerz', label: 'SSLCommerz' },
  { key: 'bkash', label: 'bKash' },
  { key: 'nagad', label: 'Nagad' },
  { key: 'paypal', label: 'PayPal' },
  { key: 'cod', label: 'Cash on Delivery (COD)' },
];

const COURIERS = [
  { key: 'pathao', label: 'Pathao Courier' },
  { key: 'steadfast', label: 'Steadfast Courier' },
  { key: 'redx', label: 'RedX' },
  { key: 'paperfly', label: 'Paperfly' },
];

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('payments');
  const [vat, setVat] = useState('');
  const [comm, setComm] = useState('');
  const [codCap, setCodCap] = useState('');
  const [codFee, setCodFee] = useState('');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data } = useQuery({
    queryKey: ['admin-settings-page'],
    queryFn: () => apiFetch<SettingsPayload>('/admin/operations?page=1'),
  });

  const gw = data?.settings.find((s) => s.key === 'gateways')?.value || {};
  const commerce = data?.settings.find((s) => s.key === 'commerce')?.value || {};
  const couriers = (commerce.couriers as Record<string, boolean>) || {
    pathao: true,
    steadfast: true,
    redx: true,
    paperfly: false,
  };
  const cod = (gw.cod as Record<string, unknown>) || {};

  const toggleGateway = async (key: string) => {
    try {
      const next =
        key === 'cod'
          ? { ...gw, cod: { ...cod, enabled: cod.enabled === false } }
          : { ...gw, [key]: gw[key] === false };
      await apiFetch('/admin/settings/gateways', {
        method: 'PATCH',
        body: JSON.stringify({ value: next }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-settings-page'] });
      notify('success', 'Payment setting updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const toggleCourier = async (key: string) => {
    try {
      const next = { ...commerce, couriers: { ...couriers, [key]: !couriers[key] } };
      await apiFetch('/admin/settings/commerce', {
        method: 'PATCH',
        body: JSON.stringify({ value: next }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-settings-page'] });
      notify('success', 'Courier setting updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const saveCodRules = async () => {
    try {
      const next = {
        ...gw,
        cod: {
          ...cod,
          maxCap: Number(codCap || cod.maxCap || 10000),
          fee: Number(codFee || cod.fee || 0),
        },
      };
      await apiFetch('/admin/settings/gateways', {
        method: 'PATCH',
        body: JSON.stringify({ value: next }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-settings-page'] });
      notify('success', 'Cash on Delivery limits saved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    }
  };

  const saveTaxAndCommission = async () => {
    try {
      const next = {
        ...commerce,
        vatPct: Number(vat || commerce.vatPct || 5),
        defaultCommissionPct: Number(comm || commerce.defaultCommissionPct || 10),
      };
      await apiFetch('/admin/settings/commerce', {
        method: 'PATCH',
        body: JSON.stringify({ value: next }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-settings-page'] });
      notify('success', 'Tax & commission saved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Logs"
        description="Configure payment methods, shipping couriers, store tax rates, and view recent admin actions."
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'payments', label: 'Payments & COD' },
          { id: 'couriers', label: 'Shipping Couriers' },
          { id: 'tax', label: 'Tax & Commission' },
          { id: 'logs', label: 'Activity Log' },
        ]}
      />

      {tab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-[#E6E5E0] bg-white divide-y divide-[#EFECE5]">
            {GATEWAYS.map((item) => {
              const enabled = item.key === 'cod' ? cod.enabled !== false : gw[item.key] !== false;
              return (
                <div key={item.key} className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center gap-3">
                    <p className="text-[15px] font-medium text-[#111111]">{item.label}</p>
                    <StatusPill status={enabled ? 'active' : 'inactive'} label={enabled ? 'Enabled' : 'Disabled'} />
                  </div>
                  <AdminButton variant="secondary" size="sm" onClick={() => toggleGateway(item.key)}>
                    {enabled ? 'Turn Off' : 'Turn On'}
                  </AdminButton>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit">
            <h2 className="text-[16px] font-semibold text-[#111111]">Cash on Delivery Limits</h2>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Maximum Order Amount (BDT)</label>
              <input
                type="number"
                value={codCap}
                onChange={(e) => setCodCap(e.target.value)}
                placeholder={String(cod.maxCap ?? 10000)}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">COD Handling Fee (BDT)</label>
              <input
                type="number"
                value={codFee}
                onChange={(e) => setCodFee(e.target.value)}
                placeholder={String(cod.fee ?? 0)}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <AdminButton onClick={saveCodRules}>Save COD Limits</AdminButton>
          </div>
        </div>
      )}

      {tab === 'couriers' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white divide-y divide-[#EFECE5] max-w-2xl">
          {COURIERS.map((c) => {
            const on = Boolean(couriers[c.key]);
            return (
              <div key={c.key} className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <p className="text-[15px] font-medium text-[#111111]">{c.label}</p>
                  <StatusPill status={on ? 'active' : 'inactive'} label={on ? 'Active' : 'Off'} />
                </div>
                <AdminButton variant="secondary" size="sm" onClick={() => toggleCourier(c.key)}>
                  {on ? 'Turn Off' : 'Turn On'}
                </AdminButton>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'tax' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 max-w-lg">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">VAT / Tax Rate (%)</label>
            <input
              type="number"
              value={vat}
              onChange={(e) => setVat(e.target.value)}
              placeholder={String(commerce.vatPct ?? 5)}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Default Seller Commission (%)</label>
            <input
              type="number"
              value={comm}
              onChange={(e) => setComm(e.target.value)}
              placeholder={String(commerce.defaultCommissionPct ?? 10)}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <AdminButton onClick={saveTaxAndCommission}>Save Tax &amp; Commission</AdminButton>
        </div>
      )}

      {tab === 'logs' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Area</th>
                <th className="px-6 py-3">Admin</th>
                <th className="px-6 py-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {(data?.auditLogs ?? []).map((log) => (
                <tr key={log.id}>
                  <td className="px-6 py-3.5 font-medium text-[#111111] capitalize">
                    {log.action.toLowerCase().replace(/_/g, ' ')}
                  </td>
                  <td className="px-6 py-3.5 text-[#52524E] capitalize">{log.entityType.replace(/_/g, ' ')}</td>
                  <td className="px-6 py-3.5 text-[#62625E]">{log.actor?.email}</td>
                  <td className="px-6 py-3.5 text-right text-[13px] text-[#7A7A75]">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
