'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { AdminButton, AdminToast, PageHeader, StatusPill, TabBar } from '@/components/admin/AdminUI';

export default function CustomerProfilePage() {
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [tab, setTab] = useState<'profile' | 'password' | 'sessions'>('profile');

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [topSize, setTopSize] = useState(user?.preferredSizes?.top || 'M');
  const [bottomSize, setBottomSize] = useState(user?.preferredSizes?.bottom || '32');
  const [footwearSize, setFootwearSize] = useState(user?.preferredSizes?.footwear || '41');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      if (user.preferredSizes?.top) setTopSize(user.preferredSizes.top);
      if (user.preferredSizes?.bottom) setBottomSize(user.preferredSizes.bottom);
      if (user.preferredSizes?.footwear) setFootwearSize(user.preferredSizes.footwear);
    }
  }, [user]);

  const { data: secData } = useQuery({
    queryKey: ['customer-sessions'],
    queryFn: () =>
      apiFetch<{
        sessions: Array<{ id: string; deviceInfo?: string; createdAt: string }>;
        connectedAccounts: Array<{ provider: string }>;
      }>('/customer/sessions'),
  });

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/customer/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          phone,
          preferredSizes: { top: topSize, bottom: bottomSize, footwear: footwearSize },
        }),
      });
      await fetchMe();
      setToast({ id: String(Date.now()), tone: 'success', text: 'Profile saved' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Save failed' });
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/customer/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setToast({ id: String(Date.now()), tone: 'success', text: 'Password updated' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Update failed' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Security"
        description="Update your name, phone, preferred clothing sizes, password, and active sessions."
      />

      <TabBar
        active={tab}
        onChange={(id) => setTab(id as 'profile' | 'password' | 'sessions')}
        tabs={[
          { id: 'profile', label: 'Personal & Sizing' },
          { id: 'password', label: 'Password' },
          { id: 'sessions', label: 'Active Sessions', count: secData?.sessions?.length ?? 0 },
        ]}
      />

      {tab === 'profile' && (
        <form onSubmit={handleProfileSave} className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Full Name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Email</label>
            <input
              disabled
              value={user?.email || ''}
              className="w-full h-10 rounded-lg border border-[#E6E5E0] bg-[#F7F7F5] px-3 text-[14px] text-[#62625E]"
            />
          </div>

          <div className="border-t border-[#EFECE5] pt-5 space-y-3">
            <h3 className="text-[14px] font-semibold text-[#111111]">Preferred Fit &amp; Sizes</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-[12px] text-[#62625E]">Tops</label>
                <select
                  value={topSize}
                  onChange={(e) => setTopSize(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
                >
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] text-[#62625E]">Bottoms</label>
                <select
                  value={bottomSize}
                  onChange={(e) => setBottomSize(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
                >
                  {['28', '30', '32', '34', '36', '38'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] text-[#62625E]">Footwear (EU)</label>
                <select
                  value={footwearSize}
                  onChange={(e) => setFootwearSize(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
                >
                  {['37', '38', '39', '40', '41', '42', '43', '44'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <AdminButton type="submit">Save Profile</AdminButton>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handlePasswordChange} className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 max-w-lg">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">New Password (min 8 characters)</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <AdminButton type="submit">Update Password</AdminButton>
        </form>
      )}

      {tab === 'sessions' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white divide-y divide-[#EFECE5] max-w-2xl">
          {(secData?.connectedAccounts ?? []).map((acc) => (
            <div key={acc.provider} className="px-6 py-4 flex items-center justify-between">
              <p className="text-[14px] font-medium text-[#111111] capitalize">Connected: {acc.provider}</p>
              <StatusPill status="verified" label="Linked" />
            </div>
          ))}
          {(secData?.sessions ?? []).length === 0 ? (
            <p className="px-6 py-8 text-[14px] text-[#7A7A75]">No active session records found.</p>
          ) : (
            (secData?.sessions ?? []).map((s) => (
              <div key={s.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[14px] font-medium text-[#111111]">
                    {s.deviceInfo || 'Web Browser Session'}
                  </p>
                  <p className="text-[12px] text-[#7A7A75]">
                    Signed in {new Date(s.createdAt).toLocaleString()}
                  </p>
                </div>
                <StatusPill status="active" />
              </div>
            ))
          )}
        </div>
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
