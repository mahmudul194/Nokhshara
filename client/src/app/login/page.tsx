'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch, getApiBase } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import type { AuthUser } from '@/types/api';
import { adminRoute } from '@/lib/admin-path';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const syncGuestCartOnLogin = useCartStore((s) => s.syncGuestCartOnLogin);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, rememberMe }),
      });
      setUser(res.user);
      await syncGuestCartOnLogin();

      if (res.user.role === 'admin') {
        router.push(adminRoute('dashboard'));
      } else if (res.user.role === 'vendor') {
        router.push('/vendor/dashboard');
      } else {
        router.push('/account');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      kicker="SIGN IN"
      title="Welcome back"
      subtitle="Access your orders, saved wardrobe, or seller workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="border border-[#B71C1C] bg-[#FFF1F2] px-4 py-3 text-xs text-[#B71C1C]">
            {error}
          </div>
        )}

        <Input
          label="Email or Phone"
          name="identifier"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="ayaat.rahman@nokshara.store"
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-[#4A4A48] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-[#111111]"
            />
            <span>Remember me for 30 days</span>
          </label>
          <Link href="/forgot-password" className="text-[#111111] underline underline-offset-4">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Sign In
        </Button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#D2CFC5]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#F5F4F0] px-3 kicker text-[#686865]">OR</span>
          </div>
        </div>

        <a
          href={`${getApiBase()}/auth/google`}
          className="flex h-11 w-full items-center justify-center gap-2 border border-[#D2CFC5] bg-white text-sm font-medium text-[#111111] hover:border-[#111111] transition-colors"
        >
          Continue with Google
        </a>

        <div className="pt-2 border-t border-[#D2CFC5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#4A4A48]">
          <span>
            New to Nokshara?{' '}
            <Link href="/register" className="font-medium text-[#111111] underline underline-offset-4">
              Create Account
            </Link>
          </span>
          <Link href="/vendor/register" className="font-medium text-[#1B3B2B] underline underline-offset-4">
            Apply as a Vendor
          </Link>
        </div>
      </form>
    </AuthSplitLayout>
  );
}
