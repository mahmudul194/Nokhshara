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
        router.push('/admin/dashboard');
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
          <div className="border border-[#9F1239] bg-[#FFF1F2] px-4 py-3 text-xs text-[#9F1239]">
            {error}
          </div>
        )}

        <Input
          label="Email or Phone"
          name="identifier"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="ayaat.rahman@rosher.store"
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
          <label className="flex items-center gap-2 text-[#52525B] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-[#141416]"
            />
            <span>Remember me for 30 days</span>
          </label>
          <Link href="/forgot-password" className="text-[#141416] underline underline-offset-4">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Sign In
        </Button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#E7E5DF]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#FAF9F6] px-3 kicker text-[#71717A]">OR</span>
          </div>
        </div>

        <a
          href={`${getApiBase()}/auth/google`}
          className="flex h-11 w-full items-center justify-center gap-2 border border-[#E7E5DF] bg-white text-sm font-medium text-[#141416] hover:border-[#141416] transition-colors"
        >
          Continue with Google
        </a>

        <div className="pt-2 border-t border-[#E7E5DF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#52525B]">
          <span>
            New to Rosher?{' '}
            <Link href="/register" className="font-medium text-[#141416] underline underline-offset-4">
              Create Account
            </Link>
          </span>
          <Link href="/vendor/register" className="font-medium text-[#8C6239] underline underline-offset-4">
            Apply as a Vendor
          </Link>
        </div>
      </form>
    </AuthSplitLayout>
  );
}
