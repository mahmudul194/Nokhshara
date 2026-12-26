'use client';

import { useState, type FormEvent } from 'react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          orderNumber: orderNumber.trim() || undefined,
          message,
        }),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-8 py-14 space-y-12">
        <div className="space-y-2 border-b border-[#D2CFC5] pb-6">
          <p className="kicker text-[#1B3B2B]">CONTACT STUDIO</p>
          <h1 className="font-display text-4xl font-semibold text-[#111111]">A question about a piece?</h1>
          <p className="text-sm text-[#4A4A48]">
            Need help with sizing, availability, an order, or shipping? Send a note to our studio team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 border border-[#D2CFC5] bg-[#111111] text-white p-8">
            {sent ? (
              <div className="py-12 space-y-3">
                <p className="kicker text-[#EAE8E1]">MESSAGE RECEIVED</p>
                <h2 className="font-display text-2xl font-semibold">We will respond within 1-2 business days.</h2>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="border border-[#FECDD3] bg-[#9F1239]/25 p-3 text-xs text-[#FFE4E6]">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="kicker text-[#EAE8E1]">Name</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 w-full border border-white/20 bg-white/5 px-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="kicker text-[#EAE8E1]">Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full border border-white/20 bg-white/5 px-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="kicker text-[#EAE8E1]">Order Number (Optional)</label>
                  <input
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="NKS-2026-1001"
                    className="h-11 w-full border border-white/20 bg-white/5 px-3 text-sm text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="kicker text-[#EAE8E1]">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border border-white/20 bg-white/5 p-3 text-sm text-white focus:outline-none"
                  />
                </div>
                <Button
                  type="submit"
                  loading={submitting}
                  className="w-full bg-[#F5F4F0] text-[#111111] hover:bg-[#EAE8E1]"
                >
                  Send Message
                </Button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="border border-[#D2CFC5] bg-white p-6 space-y-1">
              <p className="kicker text-[#1B3B2B]">Email</p>
              <p className="text-sm font-medium text-[#111111]">concierge@nokshara.store</p>
            </div>
            <div className="border border-[#D2CFC5] bg-white p-6 space-y-1">
              <p className="kicker text-[#1B3B2B]">Studio Hours</p>
              <p className="text-sm font-medium text-[#111111]">Sun - Thu, 10:00 AM - 6:00 PM (BST)</p>
            </div>
            <div className="border border-[#D2CFC5] bg-white p-6 space-y-1">
              <p className="kicker text-[#1B3B2B]">Address</p>
              <p className="text-sm font-medium text-[#111111]">Road 11, Banani, Dhaka 1213</p>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
