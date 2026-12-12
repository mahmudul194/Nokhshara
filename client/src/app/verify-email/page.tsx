'use client';

import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';

function maskTarget(val: string): string {
  if (!val.includes('@')) return val;
  const [name, domain] = val.split('@');
  return `${name.slice(0, 2)}***@${domain}`;
}

function VerifyEmailInner() {
  const router = useRouter();
  const params = useSearchParams();
  const target = params.get('target') || '';

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      refs.current[idx + 1]?.focus();
    }
  };

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Enter all 6 digits');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await apiFetch('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ target, code, purpose: 'verify_email' }),
      });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !target) return;
    setError('');
    try {
      await apiFetch('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ target, purpose: 'verify_email' }),
      });
      setCooldown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend code');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-6 py-12">
      <div className="w-full max-w-md border border-[#E7E5DF] bg-white p-8 space-y-6">
        <div className="space-y-2 text-center">
          <p className="kicker text-[#8C6239]">VERIFICATION</p>
          <h1 className="font-display text-2xl font-semibold text-[#141416]">Enter 6-digit code</h1>
          <p className="text-sm text-[#52525B]">
            Sent to <span className="font-medium text-[#141416]">{maskTarget(target) || 'your email'}</span>
          </p>
        </div>

        {error && (
          <div className="border border-[#9F1239] bg-[#FFF1F2] px-4 py-2.5 text-xs text-[#9F1239]">
            {error}
          </div>
        )}

        {success ? (
          <div className="border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-4 text-center text-sm text-[#166534]">
            Email verified. Redirecting to sign in...
          </div>
        ) : (
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="flex justify-center gap-2.5">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !d && i > 0) {
                      refs.current[i - 1]?.focus();
                    }
                  }}
                  className="h-12 w-11 border border-[#E7E5DF] text-center font-display text-lg font-semibold text-[#141416] focus:border-[#141416] focus:outline-none tabular-nums"
                />
              ))}
            </div>

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Verify & Continue
            </Button>

            <div className="flex items-center justify-between text-xs text-[#52525B]">
              <button
                type="button"
                disabled={cooldown > 0}
                onClick={handleResend}
                className="underline underline-offset-4 disabled:opacity-50"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
              </button>
              <Link href="/login" className="underline underline-offset-4">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
