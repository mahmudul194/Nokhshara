'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Plus, Star, Tag, Trash2, Zap } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface MarketingResponse {
  coupons: Array<{
    id: string;
    code: string;
    type: string;
    value: string;
    minSpend: string;
    usedCount: number;
    usageLimit: number;
    expiresAt?: string;
  }>;
  flashCampaigns: Array<{ id: string; title: string }>;
  nominations: Array<{
    id: string;
    discountPct: number;
    isApproved: boolean;
    product: { title: string };
    campaign: { title: string };
  }>;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    vendorReply?: string | null;
    user: { fullName: string };
    product: { title: string };
  }>;
}

interface VendorProductLite {
  id: string;
  title: string;
}

export default function VendorMarketingPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('coupons');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['vendor-marketing'],
    queryFn: () => apiFetch<MarketingResponse>('/vendor/marketing'),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['vendor-products-lite'],
    queryFn: () => apiFetch<VendorProductLite[]>('/vendor/products?status=published'),
    enabled: tab === 'campaigns',
  });

  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'flat'>('percentage');
  const [value, setValue] = useState('15');
  const [minSpend, setMinSpend] = useState('2000');
  const [creatingCoupon, setCreatingCoupon] = useState(false);

  const [campaignId, setCampaignId] = useState('');
  const [productId, setProductId] = useState('');
  const [discountPct, setDiscountPct] = useState('15');
  const [nominating, setNominating] = useState(false);

  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const showToast = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const handleCreateCoupon = async (e: FormEvent) => {
    e.preventDefault();
    setCreatingCoupon(true);
    try {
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
      showToast('success', 'Store coupon created.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create coupon.');
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleDeleteCoupon = async (couponId: string) => {
    try {
      await apiFetch(`/vendor/coupons/${couponId}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['vendor-marketing'] });
      showToast('success', 'Coupon removed.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not delete coupon.');
    }
  };

  const handleNominate = async (e: FormEvent) => {
    e.preventDefault();
    const targetCampaign = campaignId || data?.flashCampaigns?.[0]?.id;
    const targetProduct = productId || products[0]?.id;
    if (!targetCampaign || !targetProduct) return;
    setNominating(true);
    try {
      await apiFetch('/vendor/flash-nominations', {
        method: 'POST',
        body: JSON.stringify({
          campaignId: targetCampaign,
          productId: targetProduct,
          discountPct: Number(discountPct),
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-marketing'] });
      showToast('success', 'Product nominated for flash sale review.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Nomination failed.');
    } finally {
      setNominating(false);
    }
  };

  const handleReply = async (reviewId: string) => {
    const reply = replyText[reviewId];
    if (!reply?.trim()) return;
    try {
      await apiFetch(`/vendor/reviews/${reviewId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ reply }),
      });
      setReplyText((prev) => ({ ...prev, [reviewId]: '' }));
      await queryClient.invalidateQueries({ queryKey: ['vendor-marketing'] });
      showToast('success', 'Reply published.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to publish reply.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons & Reviews"
        description="Run store-specific discount codes, nominate garments for flash sales, and reply to customer reviews."
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'coupons', label: 'Store Coupons', count: data?.coupons?.length ?? 0 },
          { id: 'campaigns', label: 'Flash-Sale Nominations', count: data?.nominations?.length ?? 0 },
          { id: 'reviews', label: 'Customer Reviews', count: data?.reviews?.length ?? 0 },
        ]}
      />

      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#1B3B2B]" />
              <h2 className="text-[16px] font-semibold text-[#111111]">Create Store Coupon</h2>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[#3F3F3C]">Coupon Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. STUDIO15"
                required
                className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] uppercase focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[#3F3F3C]">Discount Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'percentage' | 'flat')}
                  className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat (BDT)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[#3F3F3C]">Value</label>
                <input
                  type="number"
                  min={1}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  required
                  className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[#3F3F3C]">Minimum Cart Spend (BDT)</label>
              <input
                type="number"
                min={0}
                value={minSpend}
                onChange={(e) => setMinSpend(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <AdminButton type="submit" disabled={creatingCoupon} className="w-full h-11">
              <Plus className="h-4 w-4" />
              <span>{creatingCoupon ? 'Creating...' : 'Create Coupon'}</span>
            </AdminButton>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden h-fit">
            <div className="px-5 py-4 border-b border-[#E6E5E0]">
              <h2 className="text-[16px] font-semibold text-[#111111]">Active Coupons</h2>
              <p className="text-[13px] text-[#62625E]">Valid for 30 days on up to 100 orders.</p>
            </div>
            {isLoading ? (
              <p className="px-5 py-8 text-center text-[14px] text-[#62625E]">Loading coupons...</p>
            ) : (data?.coupons || []).length === 0 ? (
              <p className="px-5 py-8 text-center text-[14px] text-[#62625E]">
                No store coupons created yet.
              </p>
            ) : (
              <div className="divide-y divide-[#EEEDE8]">
                {(data?.coupons || []).map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#111111] tracking-wide">{c.code}</p>
                      <p className="text-[13px] text-[#62625E]">
                        {c.type === 'percentage' ? `${c.value}% off` : `৳${c.value} off`} &middot; Min spend ৳{c.minSpend}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[13px] tabular-nums text-[#52524E]">
                        {c.usedCount}/{c.usageLimit} used
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c.id)}
                        aria-label={`Delete coupon ${c.code}`}
                        className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#E6E5E0] text-[#9F1239] hover:bg-[#FFF1F2] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'campaigns' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleNominate}
            className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#1B3B2B]" />
              <h2 className="text-[16px] font-semibold text-[#111111]">Nominate a Product</h2>
            </div>

            {(data?.flashCampaigns || []).length === 0 ? (
              <p className="text-[14px] text-[#62625E]">
                No active flash-sale campaigns are accepting nominations right now.
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-[#3F3F3C]">Campaign</label>
                  <select
                    value={campaignId || data?.flashCampaigns?.[0]?.id || ''}
                    onChange={(e) => setCampaignId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
                  >
                    {(data?.flashCampaigns || []).map((fc) => (
                      <option key={fc.id} value={fc.id}>{fc.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-[#3F3F3C]">Product</label>
                  <select
                    value={productId || products[0]?.id || ''}
                    onChange={(e) => setProductId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-[#3F3F3C]">Discount (%)</label>
                  <input
                    type="number"
                    min={5}
                    max={70}
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    required
                    className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums"
                  />
                </div>

                <AdminButton type="submit" disabled={nominating || products.length === 0} className="w-full h-11">
                  {nominating ? 'Submitting...' : 'Submit Nomination'}
                </AdminButton>
              </>
            )}
          </form>

          <div className="lg:col-span-7 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden h-fit">
            <div className="px-5 py-4 border-b border-[#E6E5E0]">
              <h2 className="text-[16px] font-semibold text-[#111111]">Submitted Nominations</h2>
            </div>
            {(data?.nominations || []).length === 0 ? (
              <p className="px-5 py-8 text-center text-[14px] text-[#62625E]">
                No flash-sale nominations submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-[#EEEDE8]">
                {(data?.nominations || []).map((n) => (
                  <div key={n.id} className="flex items-center justify-between gap-4 px-5 py-4 text-[14px]">
                    <div className="min-w-0">
                      <p className="font-medium text-[#111111] truncate">{n.product.title}</p>
                      <p className="text-[13px] text-[#62625E]">
                        {n.campaign.title} &middot; {n.discountPct}% off
                      </p>
                    </div>
                    <StatusPill status={n.isApproved ? 'approved' : 'pending'} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6E5E0] flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#1B3B2B]" />
            <h2 className="text-[16px] font-semibold text-[#111111]">Customer Reviews Inbox</h2>
          </div>
          {isLoading ? (
            <p className="px-5 py-8 text-center text-[14px] text-[#62625E]">Loading reviews...</p>
          ) : (data?.reviews || []).length === 0 ? (
            <p className="px-5 py-8 text-center text-[14px] text-[#62625E]">
              No customer reviews yet.
            </p>
          ) : (
            <div className="divide-y divide-[#EEEDE8]">
              {(data?.reviews || []).map((r) => (
                <div key={r.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[14px]">
                      <span className="font-semibold text-[#111111]">{r.user.fullName}</span>
                      <span className="text-[#7A7A75]"> reviewed </span>
                      <span className="font-medium text-[#111111]">{r.product.title}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-0.5 text-[12px] font-semibold text-[#92400E] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {r.rating}/5
                    </span>
                  </div>

                  <p className="text-[14px] text-[#3F3F3C] leading-relaxed">{r.comment}</p>

                  {r.vendorReply ? (
                    <div className="rounded-lg border border-[#BBF7D0] bg-[#ECFDF3] px-4 py-2.5 text-[13px] text-[#166534]">
                      <span className="font-semibold">Your reply: </span>
                      {r.vendorReply}
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={replyText[r.id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [r.id]: e.target.value })}
                        placeholder="Write a public reply as your brand..."
                        className="h-10 flex-1 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
                      />
                      <AdminButton size="sm" variant="secondary" onClick={() => handleReply(r.id)}>
                        Post Reply
                      </AdminButton>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
