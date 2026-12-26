'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { SafeImage } from '@/components/ui/SafeImage';
import { apiFetch } from '@/lib/api';
import { useUiStore } from '@/stores/uiStore';
import type { ProductSummary } from '@/types/api';

export function QuickViewModal() {
  const slug = useUiStore((s) => s.quickViewSlug);
  const closeQuickView = useUiStore((s) => s.closeQuickView);

  const { data, isLoading } = useQuery({
    queryKey: ['quick-view', slug],
    queryFn: () => apiFetch<{ product: ProductSummary }>(`/catalog/products/${slug}`),
    enabled: Boolean(slug),
  });

  const product = data?.product ?? null;

  return (
    <Modal open={Boolean(slug)} onClose={closeQuickView} title={product?.title || 'Quick View'}>
      {isLoading || !product ? (
        <div className="py-12 text-center text-[15px] text-[#4A4A48]">
          {isLoading ? 'Loading garment details...' : 'Product unavailable.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative aspect-[3/4] bg-[#EAE8E1] overflow-hidden">
            <SafeImage
              src={product.images[0]?.url || '/images/products/shirt-1.webp'}
              alt={product.title}
              fill
              sizes="400px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="kicker text-[#1B3B2B]">{product.vendor.storeName}</p>
              <h3 className="font-display text-3xl text-[#111111]">{product.title}</h3>
              <Price amount={product.basePrice} className="text-2xl font-medium" />
              <p className="text-[15px] text-[#4A4A48] leading-relaxed">
                {product.fabricSpec || 'Crafted in small batches from natural textiles.'}
              </p>
            </div>
            <Link href={`/product/${product.slug}`} onClick={closeQuickView}>
              <Button variant="primary" className="w-full">Open Full Garment Dossier</Button>
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
