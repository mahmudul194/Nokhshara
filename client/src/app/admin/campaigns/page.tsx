'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Plus, Search, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  ConfirmDialog,
  ImageUploadField,
  PageHeader,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface CampaignRow {
  id: string;
  type: string;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  ctaHref?: string | null;
  isActive: boolean;
}

interface StorefrontConfig {
  announcementText?: string;
  womenTitle?: string;
  womenSubtitle?: string;
  womenImage?: string;
  menTitle?: string;
  menSubtitle?: string;
  menImage?: string;
}

interface WelcomePopupConfig {
  enabled: boolean;
  kicker: string;
  headline: string;
  subtitle: string;
  couponCode: string;
  minSpendNote: string;
  imageUrl: string;
}

interface SubscriberRow {
  id: string;
  name?: string | null;
  email: string;
  createdAt: string;
}

export default function AdminStorefrontPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('hero');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);
  const [subSearch, setSubSearch] = useState('');
  const [deleteSub, setDeleteSub] = useState<SubscriberRow | null>(null);

  const [newSlide, setNewSlide] = useState({
    title: '',
    subtitle: '',
    imageUrl: '/images/banners/hero-2.webp',
    ctaHref: '/shop',
  });

  const [config, setConfig] = useState<StorefrontConfig>({
    announcementText: 'Complimentary Express Dispatch Over BDT 3,500',
    womenTitle: 'WOMEN',
    womenSubtitle: 'Quiet strength, careful detail, and a silhouette drawn for the way you actually dress.',
    womenImage: '/images/women.avif',
    menTitle: 'MEN',
    menSubtitle: 'Clean lines, easy confidence, and hard-wearing pieces built for the way you live.',
    menImage: '/images/men.avif',
  });

  const [popupConfig, setPopupConfig] = useState<WelcomePopupConfig>({
    enabled: true,
    kicker: 'Welcome to Nokshara',
    headline: 'Enjoy 10% Off Your First Order',
    subtitle: 'Get early access to new atelier releases, limited runs, and seasonal edits.',
    couponCode: 'WELCOME10',
    minSpendNote: 'Apply this code in your bag or at checkout on orders over BDT 1,500.',
    imageUrl: '/images/banners/welcome-popup.webp',
  });

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data: catalog } = useQuery({
    queryKey: ['admin-catalog-campaigns'],
    queryFn: () => apiFetch<{ campaigns: CampaignRow[] }>('/admin/catalog'),
  });

  const { data: storefrontSetting } = useQuery({
    queryKey: ['admin-setting-storefront'],
    queryFn: () => apiFetch<{ value?: StorefrontConfig } | null>('/admin/settings/storefront'),
  });

  const { data: popupSetting } = useQuery({
    queryKey: ['admin-setting-welcome-popup'],
    queryFn: () => apiFetch<{ value?: Partial<WelcomePopupConfig> } | null>('/admin/settings/welcome_popup'),
  });

  const { data: newsletterData, isLoading: loadingSubs } = useQuery({
    queryKey: ['admin-newsletter', subSearch],
    queryFn: () =>
      apiFetch<{ subscribers: SubscriberRow[]; total: number }>(
        `/admin/newsletter?q=${encodeURIComponent(subSearch)}`,
      ),
  });

  useEffect(() => {
    if (storefrontSetting?.value) {
      setConfig((prev) => ({ ...prev, ...storefrontSetting.value }));
    }
  }, [storefrontSetting]);

  useEffect(() => {
    if (popupSetting?.value) {
      setPopupConfig((prev) => ({ ...prev, ...popupSetting.value }));
    }
  }, [popupSetting]);

  const heroSlides = (catalog?.campaigns ?? []).filter((c) => c.type === 'hero_slide');
  const subscribers = newsletterData?.subscribers ?? [];
  const totalSubs = newsletterData?.total ?? subscribers.length;

  const createSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlide.title.trim() || !newSlide.imageUrl.trim()) {
      notify('error', 'Please enter a title and image');
      return;
    }
    try {
      await apiFetch('/admin/campaigns', {
        method: 'POST',
        body: JSON.stringify({ type: 'hero_slide', ...newSlide, isActive: true }),
      });
      setNewSlide({ title: '', subtitle: '', imageUrl: '/images/banners/hero-2.webp', ctaHref: '/shop' });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog-campaigns'] });
      notify('success', 'Hero slide added');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save slide');
    }
  };

  const toggleSlide = async (slide: CampaignRow) => {
    try {
      await apiFetch(`/admin/campaigns/${slide.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          type: slide.type,
          title: slide.title,
          subtitle: slide.subtitle || undefined,
          imageUrl: slide.imageUrl || undefined,
          ctaHref: slide.ctaHref || undefined,
          isActive: !slide.isActive,
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog-campaigns'] });
      notify('success', slide.isActive ? 'Slide hidden' : 'Slide activated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const deleteSlide = async (id: string) => {
    try {
      await apiFetch(`/admin/campaigns/${id}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog-campaigns'] });
      notify('success', 'Slide deleted');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const saveConfig = async () => {
    try {
      await apiFetch('/admin/settings/storefront', {
        method: 'PATCH',
        body: JSON.stringify({ value: config }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-setting-storefront'] });
      notify('success', 'Storefront copy & images saved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    }
  };

  const savePopupConfig = async () => {
    try {
      await apiFetch('/admin/settings/welcome_popup', {
        method: 'PATCH',
        body: JSON.stringify({
          value: {
            ...popupConfig,
            couponCode: popupConfig.couponCode.trim().toUpperCase() || 'WELCOME10',
          },
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-setting-welcome-popup'] });
      notify('success', 'Welcome popup settings saved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save popup settings');
    }
  };

  const handleDeleteSubscriber = async () => {
    if (!deleteSub) return;
    try {
      await apiFetch(`/admin/newsletter/${deleteSub.id}`, { method: 'DELETE' });
      setDeleteSub(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-newsletter'] });
      notify('success', 'Subscriber removed');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete subscriber');
    }
  };

  const exportSubscribersCsv = () => {
    const header = 'Name,Email,SubscribedAt';
    const rows = subscribers.map((s) => {
      const safeName = (s.name || '').replace(/"/g, '""');
      const safeEmail = s.email.replace(/"/g, '""');
      return `"${safeName}","${safeEmail}","${new Date(s.createdAt).toISOString()}"`;
    });
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nokshara-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Storefront Editor"
        description="Edit the banners, text, welcome offer popup, and subscriber list for the live Nokshara storefront."
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'hero', label: 'Hero Slides', count: heroSlides.length },
          { id: 'split', label: 'Women & Men Split' },
          { id: 'announcement', label: 'Top Bar Message' },
          { id: 'popup', label: 'Welcome Popup' },
          { id: 'subscribers', label: 'Subscribers', count: totalSubs },
        ]}
      />

      {tab === 'hero' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={createSlide} className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit">
            <h2 className="text-[16px] font-semibold text-[#111111]">Add Hero Slide</h2>
            <ImageUploadField
              label="Slide Photo (landscape recommended)"
              value={newSlide.imageUrl}
              onChange={(url) => setNewSlide({ ...newSlide, imageUrl: url })}
            />
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Headline *</label>
              <input
                required
                value={newSlide.title}
                onChange={(e) => setNewSlide({ ...newSlide, title: e.target.value })}
                placeholder="e.g. Considered Tailoring"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Subtitle</label>
              <input
                value={newSlide.subtitle}
                onChange={(e) => setNewSlide({ ...newSlide, subtitle: e.target.value })}
                placeholder="Short one-line description"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Button Link</label>
              <input
                value={newSlide.ctaHref}
                onChange={(e) => setNewSlide({ ...newSlide, ctaHref: e.target.value })}
                placeholder="/shop"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <AdminButton type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Add Slide
            </AdminButton>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {heroSlides.length === 0 ? (
              <div className="rounded-xl border border-[#E6E5E0] bg-white p-8 text-center text-[14px] text-[#7A7A75]">
                No custom hero slides yet. The homepage currently displays its default editorial slides.
              </div>
            ) : (
              heroSlides.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-xl border border-[#E6E5E0] bg-white p-4"
                >
                  <div className="h-20 w-32 rounded-lg overflow-hidden bg-[#F4F3EE] shrink-0">
                    {s.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.imageUrl} alt={s.title} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#111111] truncate">{s.title}</p>
                    <p className="text-[13px] text-[#62625E] truncate">{s.subtitle || s.ctaHref}</p>
                    <div className="mt-1.5">
                      <StatusPill status={s.isActive ? 'active' : 'inactive'} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <AdminButton variant="secondary" size="sm" onClick={() => toggleSlide(s)}>
                      {s.isActive ? 'Hide' : 'Show'}
                    </AdminButton>
                    <AdminButton variant="ghost" size="sm" className="text-[#9F1239]" onClick={() => deleteSlide(s.id)}>
                      <Trash2 className="h-4 w-4" />
                    </AdminButton>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'split' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-6 max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">Women Panel</h3>
              <ImageUploadField
                label="Women Photo"
                value={config.womenImage || ''}
                onChange={(url) => setConfig({ ...config, womenImage: url })}
              />
              <input
                value={config.womenTitle || ''}
                onChange={(e) => setConfig({ ...config, womenTitle: e.target.value })}
                placeholder="Heading"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
              <textarea
                rows={3}
                value={config.womenSubtitle || ''}
                onChange={(e) => setConfig({ ...config, womenSubtitle: e.target.value })}
                className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">Men Panel</h3>
              <ImageUploadField
                label="Men Photo"
                value={config.menImage || ''}
                onChange={(url) => setConfig({ ...config, menImage: url })}
              />
              <input
                value={config.menTitle || ''}
                onChange={(e) => setConfig({ ...config, menTitle: e.target.value })}
                placeholder="Heading"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
              <textarea
                rows={3}
                value={config.menSubtitle || ''}
                onChange={(e) => setConfig({ ...config, menSubtitle: e.target.value })}
                className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <AdminButton onClick={saveConfig}>Save Women &amp; Men Section</AdminButton>
          </div>
        </div>
      )}

      {tab === 'announcement' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 max-w-2xl">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Top Announcement Bar Text</label>
            <input
              value={config.announcementText || ''}
              onChange={(e) => setConfig({ ...config, announcementText: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <AdminButton onClick={saveConfig}>Save Message</AdminButton>
        </div>
      )}

      {tab === 'popup' && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5 max-w-3xl">
          <div className="flex items-center justify-between gap-4 border-b border-[#E6E5E0] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#111111]">First-Visit Welcome Offer</h2>
              <p className="text-[13px] text-[#62625E]">Shown once to new storefront visitors after 1.4 seconds.</p>
            </div>
            <label className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={popupConfig.enabled}
                onChange={(e) => setPopupConfig({ ...popupConfig, enabled: e.target.checked })}
                className="h-4 w-4 rounded accent-[#1B3B2B]"
              />
              <span>{popupConfig.enabled ? 'Enabled' : 'Disabled'}</span>
            </label>
          </div>

          <ImageUploadField
            label="Popup Portrait Image (3:4 recommended)"
            value={popupConfig.imageUrl}
            onChange={(url) => setPopupConfig({ ...popupConfig, imageUrl: url })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Small Kicker</label>
              <input
                value={popupConfig.kicker}
                onChange={(e) => setPopupConfig({ ...popupConfig, kicker: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Coupon Code (must exist in Coupons)</label>
              <input
                value={popupConfig.couponCode}
                onChange={(e) => setPopupConfig({ ...popupConfig, couponCode: e.target.value.toUpperCase() })}
                placeholder="WELCOME10"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] uppercase"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Headline</label>
            <input
              value={popupConfig.headline}
              onChange={(e) => setPopupConfig({ ...popupConfig, headline: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Subtitle</label>
            <textarea
              rows={2}
              value={popupConfig.subtitle}
              onChange={(e) => setPopupConfig({ ...popupConfig, subtitle: e.target.value })}
              className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Post-Signup Note (also sent in welcome email)</label>
            <input
              value={popupConfig.minSpendNote}
              onChange={(e) => setPopupConfig({ ...popupConfig, minSpendNote: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>

          <div className="flex justify-end pt-2">
            <AdminButton onClick={savePopupConfig}>Save Popup Settings</AdminButton>
          </div>
        </div>
      )}

      {tab === 'subscribers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px]"
              />
            </div>
            <AdminButton
              variant="secondary"
              disabled={subscribers.length === 0}
              onClick={exportSubscribersCsv}
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </AdminButton>
          </div>

          <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
                  <tr>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Subscribed</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEDE8]">
                  {loadingSubs ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-[#62625E]">
                        Loading subscribers...
                      </td>
                    </tr>
                  ) : subscribers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-[#62625E]">
                        No newsletter subscribers yet.
                      </td>
                    </tr>
                  ) : (
                    subscribers.map((s) => (
                      <tr key={s.id} className="h-14 hover:bg-[#FAFAF8]">
                        <td className="px-5 py-3 font-medium text-[#111111]">{s.name || '—'}</td>
                        <td className="px-5 py-3 text-[#3F3F3C]">{s.email}</td>
                        <td className="px-5 py-3 text-[#62625E] whitespace-nowrap">
                          {new Date(s.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <AdminButton
                            variant="ghost"
                            size="sm"
                            className="text-[#9F1239]"
                            onClick={() => setDeleteSub(s)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </AdminButton>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteSub)}
        title="Remove subscriber?"
        message={`This removes ${deleteSub?.email} from your newsletter subscriber list.`}
        confirmLabel="Remove"
        onCancel={() => setDeleteSub(null)}
        onConfirm={handleDeleteSubscriber}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
