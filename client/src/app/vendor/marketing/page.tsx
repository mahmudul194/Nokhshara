'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface MarketingResponse {
  coupons: Array<{ id: string; code: string; type: string; value: string; minSpend: string; usedCount: number; usageLimit: number }>;
  flashCampaigns: Array<{ id: string; title: string }>;
  nominations: Array<{ id: string; discountPct: number; isApproved: boolean; product: { title: string }; campaign: { title: string } }>;
  reviews: Array<{ id: string; rating: number; comment: string; vendorReply?: string | null; user: { fullName: string }; product: { title: string } }>;
}

export default function VendorMarketingPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['vendor-marketing'],
    queryFn: () => apiFetch<MarketingResponse>('/vendor/marketing'),
  });

  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'flat'>('percentage');
  const [value, setValue] = useState('15');
  const [minSpend, setMinSpend] = useState('2000');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const handleCreateCoupon = async (e: FormEvent) => {
    e.preventDefault();
    await apiFetch('/vendor/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code,
        type,
        value: Number(value),
        minSpend: Number(minSpend),
        usageLimit: 100,
        expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      }),
    });
    setCode('');
    await queryClient.invalidateQueries({ queryKey: ['vendor-marketing'] });
  };

  const handleReply = async (reviewId: string) => {
    const reply = replyText[reviewId];
    if (!reply?.trim()) return;
    await apiFetch(`/vendor/reviews/${reviewId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ reply }),
    });
    await queryClient.invalidateQueries({ queryKey: ['vendor-marketing'] });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E7E5DF] pb-4">
        <p className="kicker text-[#8C6239]">PROMOTIONS &amp; REPUTATION</p>
        <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">Store Marketing</h1>
      </div>

      {/* S1: Coupon Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreateCoupon} className="lg:col-span-5 border border-[#E7E5DF] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#52525B]">Create Store Coupon</h2>
          <Input label="Coupon Code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SEREIN15" required />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="kicker text-[#52525B]">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as 'percentage' | 'flat')} className="h-11 w-full border border-[#E7E5DF] px-3 text-sm">
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (BDT)</option>
              </select>
            </div>
            <Input label="Discount Value" type="number" value={value} onChange={(e) => setValue(e.target.value)} required />
          </div>
          <Input label="Min Cart Spend (BDT)" type="number" value={minSpend} onChange={(e) => setMinSpend(e.target.value)} required />
          <Button type="submit" className="w-full">Create Coupon</Button>
        </form>

        <div className="lg:col-span-7 border border-[#E7E5DF] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#52525B]">Active Store Coupons</h2>
          <div className="divide-y divide-[#E7E5DF] text-sm">
            {(data?.coupons || []).map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-semibold text-[#141416]">{c.code}</p>
                  <p className="text-xs text-[#71717A]">
                    {c.type === 'percentage' ? `${c.value}% off` : `৳${c.value} off`} &bull; Min ৳{c.minSpend}
                  </p>
                </div>
                <span className="text-xs tabular-nums text-[#52525B]">{c.usedCount}/{c.usageLimit} used</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* S2: Flash-Sale Nominations */}
      <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#52525B]">Flash-Sale Nominations</h2>
        <div className="divide-y divide-[#E7E5DF] text-sm">
          {(data?.nominations || []).map((n) => (
            <div key={n.id} className="flex items-center justify-between py-3">
              <span>{n.product.title} — {n.campaign.title} (-{n.discountPct}%)</span>
              <Badge tone={n.isApproved ? 'sage' : 'amber'}>{n.isApproved ? 'Approved' : 'Pending'}</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* S3: Reviews Inbox */}
      <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#52525B]">Customer Reviews Inbox</h2>
        <div className="divide-y divide-[#E7E5DF]">
          {(data?.reviews || []).map((r) => (
            <div key={r.id} className="py-4 space-y-2 text-sm">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{r.user.fullName} on {r.product.title}</span>
                <span className="text-[#8C6239]">{r.rating} ★</span>
              </div>
              <p className="text-[#52525B]">{r.comment}</p>
              {r.vendorReply ? (
                <p className="text-xs text-[#166534]">Replied: {r.vendorReply}</p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText[r.id] || ''}
                    onChange={(e) => setReplyText({ ...replyText, [r.id]: e.target.value })}
                    placeholder="Reply as Brand..."
                    className="h-9 flex-1 border border-[#E7E5DF] px-3 text-xs"
                  />
                  <Button size="sm" variant="outline" onClick={() => handleReply(r.id)}>Reply</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
