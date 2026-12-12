'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      router.push('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F4F0] px-6 py-12">
      <div className="w-full max-w-md border border-[#D2CFC5] bg-white p-8 space-y-6">
        <div className="space-y-2">
          <p className="kicker text-[#1B3B2B]">RESET PASSWORD</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111]">Set a new password</h1>
          <p className="text-sm text-[#4A4A48]">
            Updating your password revokes all active sessions across devices.
          </p>
        </div>

        {error && (
          <div className="border border-[#B71C1C] bg-[#FFF1F2] px-4 py-2.5 text-xs text-[#B71C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
          />
          <Input
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            required
          />
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Update &amp; Sign In
          </Button>
          <p className="text-center text-xs text-[#4A4A48]">
            <Link href="/login" className="underline underline-offset-4">
              Return to Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F4F0]" />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
