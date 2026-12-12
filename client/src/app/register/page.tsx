'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch, getApiBase } from '@/lib/api';

function getStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: password ? labels[Math.max(0, score - 1)] : '' };
}

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = useMemo(() => getStrength(password), [password]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms and Privacy Policy');
      return;
    }

    setLoading(true);
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone: phone || undefined, password, marketingOptIn }),
      });
      router.push(`/verify-email?target=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      kicker="CREATE ACCOUNT"
      title="Join Nokshara"
      subtitle="Save sizes, track multi-vendor orders, and request 14-day size exchanges."
      imageUrl="/images/auth/register.webp"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="border border-[#B71C1C] bg-[#FFF1F2] px-4 py-3 text-xs text-[#B71C1C]">
            {error}
          </div>
        )}

        <Input
          label="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ayaat Rahman"
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <Input
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+88017..."
          />
        </div>

        <div className="space-y-1.5">
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
          />
          {password && (
            <div className="flex items-center gap-2 pt-1">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    className={`h-1 flex-1 ${
                      strength.score >= idx
                        ? strength.score >= 3
                          ? 'bg-[#1B5E20]'
                          : 'bg-[#1B3B2B]'
                        : 'bg-[#D2CFC5]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[#4A4A48]">{strength.label}</span>
            </div>
          )}
        </div>

        <Input
          label="Confirm Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter password"
          required
        />

        <div className="space-y-2 text-xs text-[#4A4A48]">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-0.5 accent-[#111111]"
            />
            <span>Receive editorial lookbooks and early access to seasonal drops.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 accent-[#111111]"
              required
            />
            <span>
              I agree to the{' '}
              <Link href="/policies/terms" className="text-[#111111] underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/policies/privacy" className="text-[#111111] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Create Account
        </Button>

        <a
          href={`${getApiBase()}/auth/google`}
          className="flex h-11 w-full items-center justify-center border border-[#D2CFC5] bg-white text-sm font-medium text-[#111111] hover:border-[#111111] transition-colors"
        >
          Sign up with Google
        </a>

        <p className="text-center text-xs text-[#4A4A48]">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-[#111111] underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </form>
    </AuthSplitLayout>
  );
}
