'use client';

import { useState, type FormEvent } from 'react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-8 py-14 space-y-12">
        <div className="space-y-2 border-b border-[#E7E5DF] pb-6">
          <p className="kicker text-[#8C6239]">CONTACT STUDIO</p>
          <h1 className="font-display text-4xl font-semibold text-[#141416]">A question about a piece?</h1>
          <p className="text-sm text-[#52525B]">
            Need help with sizing, availability, an order, or shipping? Send a note to our studio team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 border border-[#E7E5DF] bg-[#141416] text-white p-8">
            {sent ? (
              <div className="py-12 space-y-3">
                <p className="kicker text-[#D6C3A5]">MESSAGE RECEIVED</p>
                <h2 className="font-display text-2xl font-semibold">We will respond within 1-2 business days.</h2>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="kicker text-[#D6C3A5]">Name</label>
                    <input required className="h-11 w-full border border-white/20 bg-white/5 px-3 text-sm text-white focus:outline-none" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="kicker text-[#D6C3A5]">Email</label>
                    <input type="email" required className="h-11 w-full border border-white/20 bg-white/5 px-3 text-sm text-white focus:outline-none" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="kicker text-[#D6C3A5]">Order Number (Optional)</label>
                  <input placeholder="RSH-2026-1001" className="h-11 w-full border border-white/20 bg-white/5 px-3 text-sm text-white focus:outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="kicker text-[#D6C3A5]">Message</label>
                  <textarea rows={4} required className="w-full border border-white/20 bg-white/5 p-3 text-sm text-white focus:outline-none" />
                </div>
                <Button type="submit" className="w-full bg-[#FAF9F6] text-[#141416] hover:bg-[#D6C3A5]">
                  Send Message
                </Button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="border border-[#E7E5DF] bg-white p-6 space-y-1">
              <p className="kicker text-[#8C6239]">Email</p>
              <p className="text-sm font-medium text-[#141416]">concierge@rosher.store</p>
            </div>
            <div className="border border-[#E7E5DF] bg-white p-6 space-y-1">
              <p className="kicker text-[#8C6239]">Studio Hours</p>
              <p className="text-sm font-medium text-[#141416]">Sun - Thu, 10:00 AM - 6:00 PM (BST)</p>
            </div>
            <div className="border border-[#E7E5DF] bg-white p-6 space-y-1">
              <p className="kicker text-[#8C6239]">Address</p>
              <p className="text-sm font-medium text-[#141416]">Road 11, Banani, Dhaka 1213</p>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
