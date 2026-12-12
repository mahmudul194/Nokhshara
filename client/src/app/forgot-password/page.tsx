'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F4F0] px-6 py-12">
      <div className="w-full max-w-md border border-[#D2CFC5] bg-white p-8 space-y-6">
        <div className="space-y-2">
          <p className="kicker text-[#1B3B2B]">PASSWORD RECOVERY</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111]">Forgot password</h1>
          <p className="text-sm text-[#4A4A48]">
            Enter your account email and we will send a single-use reset link.
          </p>
        </div>

        {error && (
          <div className="border border-[#B71C1C] bg-[#FFF1F2] px-4 py-2.5 text-xs text-[#B71C1C]">
            {error}
          </div>
        )}

        {submitted ? (
          <div className="space-y-4">
            <div className="border border-[#D2CFC5] bg-[#F5F4F0] p-4 text-sm text-[#111111]">
              If an account exists, check your inbox for a password reset link.
            </div>
            <Link
              href="/login"
              className="inline-flex h-10 w-full items-center justify-center bg-[#111111] text-sm font-medium text-white"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Send Reset Link
            </Button>
            <p className="text-center text-xs text-[#4A4A48]">
              <Link href="/login" className="underline underline-offset-4">
                Back to Sign In
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
