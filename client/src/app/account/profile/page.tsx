'use client';

import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function CustomerProfilePage() {
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [topSize, setTopSize] = useState(user?.preferredSizes?.top || 'M');
  const [savedMsg, setSavedMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  const { data: secData } = useQuery({
    queryKey: ['customer-sessions'],
    queryFn: () =>
      apiFetch<{ sessions: Array<{ id: string; deviceInfo?: string; createdAt: string }>; connectedAccounts: Array<{ provider: string }> }>(
        '/customer/sessions',
      ),
  });

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    await apiFetch('/customer/profile', {
      method: 'PATCH',
      body: JSON.stringify({ fullName, phone, preferredSizes: { top: topSize } }),
    });
    await fetchMe();
    setSavedMsg('Profile updated.');
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await apiFetch('/customer/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwMsg('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwMsg(err instanceof Error ? err.message : 'Unable to update password');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#D2CFC5] pb-4">
        <p className="kicker text-[#1B3B2B]">ACCOUNT SETTINGS</p>
        <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">Profile &amp; Security</h1>
      </div>

      {/* S1: Profile & Fit */}
      <form onSubmit={handleProfileSave} className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">Personal &amp; Fit Profile</h2>
        {savedMsg && <p className="text-xs text-[#1B5E20]">{savedMsg}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Preferred Top Size</label>
            <select
              value={topSize}
              onChange={(e) => setTopSize(e.target.value)}
              className="h-11 w-full border border-[#D2CFC5] bg-white px-3 text-sm"
            >
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                <option key={sz} value={sz}>{sz}</option>
              ))}
            </select>
          </div>
        </div>
        <Button type="submit">Save Profile</Button>
      </form>

      {/* S2: Password & Sessions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handlePasswordChange} className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#4A4A48]">Change Password</h2>
          {pwMsg && <p className="text-xs text-[#1B3B2B]">{pwMsg}</p>}
          <Input label="Current Password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          <Input label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <Button type="submit" variant="outline">Update Password</Button>
        </form>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#4A4A48]">Active Sessions</h2>
          <div className="space-y-2 text-xs text-[#4A4A48]">
            {(secData?.sessions || []).map((s) => (
              <div key={s.id} className="border-b border-[#D2CFC5] pb-2">
                <p className="font-medium text-[#111111] truncate">{s.deviceInfo || 'Web Session'}</p>
                <p className="text-[#686865]">{new Date(s.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
