'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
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

export default function AdminStorefrontPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('hero');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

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

  useEffect(() => {
    if (storefrontSetting?.value) {
      setConfig((prev) => ({ ...prev, ...storefrontSetting.value }));
    }
  }, [storefrontSetting]);

  const heroSlides = (catalog?.campaigns ?? []).filter((c) => c.type === 'hero_slide');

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Storefront Editor"
        description="Edit the actual banners, text, and images displayed on the live Nokshara homepage."
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'hero', label: 'Hero Slides', count: heroSlides.length },
          { id: 'split', label: 'Women & Men Split' },
          { id: 'announcement', label: 'Top Bar Message' },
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

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
