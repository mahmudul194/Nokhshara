'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { AdminButton, AdminToast, PageHeader, StatusPill } from '@/components/admin/AdminUI';
import type { ProductSummary } from '@/types/api';

export default function CustomerWishlistPage() {
  const queryClient = useQueryClient();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUiStore((s) => s.openCart);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['customer-wishlist'],
    queryFn: () => apiFetch<Array<{ id: string; product: ProductSummary }>>('/customer/wishlist'),
  });

  const handleClearOos = async () => {
    try {
      await apiFetch('/customer/wishlist/clear-oos', { method: 'POST' });
      await queryClient.invalidateQueries({ queryKey: ['customer-wishlist'] });
      await queryClient.invalidateQueries({ queryKey: ['customer-overview'] });
      setToast({ id: String(Date.now()), tone: 'success', text: 'Out-of-stock items cleared' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Action failed' });
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await apiFetch('/customer/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      await queryClient.invalidateQueries({ queryKey: ['customer-wishlist'] });
      await queryClient.invalidateQueries({ queryKey: ['customer-overview'] });
      setToast({ id: String(Date.now()), tone: 'success', text: 'Removed from saved items' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Failed to remove' });
    }
  };

  const handleMoveToCart = (product: ProductSummary) => {
    const v = product.variants.find((x) => x.stockQty - x.reservedQty > 0) || product.variants[0];
    if (!v) return;
    addItem({
      variantId: v.id,
      productId: product.id,
      productSlug: product.slug,
      title: product.title,
      vendorId: product.vendor.id,
      vendorName: product.vendor.storeName,
      vendorSlug: product.vendor.slug,
      colorName: v.colorName,
      colorHex: v.colorHex,
      sizeLabel: v.sizeLabel,
      unitPrice: Number(v.salePrice ?? v.price),
      maxStock: Math.max(1, v.stockQty - v.reservedQty),
      imageUrl: product.images[0]?.url || '',
      quantity: 1,
    });
    openCart();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved Items"
        description="Pieces you saved for later. Move them straight to your bag anytime."
        actions={
          items.length > 0 && (
            <AdminButton variant="secondary" onClick={handleClearOos}>
              Clear Out-of-Stock
            </AdminButton>
          )
        }
      />

      {isLoading ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-10 text-center text-[14px] text-[#7A7A75]">
          Loading saved items...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-12 text-center space-y-4">
          <p className="text-[15px] text-[#52524E]">You have no saved items yet.</p>
          <Link
            href="/shop"
            className="inline-flex h-10 items-center rounded-lg bg-[#1B3B2B] px-5 text-[14px] font-medium text-white hover:bg-[#142D20]"
          >
            Browse Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(({ id, product }) => {
            const totalStock = product.variants.reduce(
              (sum, v) => sum + Math.max(0, v.stockQty - v.reservedQty),
              0,
            );
            return (
              <div
                key={id}
                className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden flex flex-col"
              >
                <Link href={`/product/${product.slug}`} className="relative aspect-[3/4] bg-[#F4F3EE] block">
                  {product.images[0]?.url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.images[0].url}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12px] text-[#7A7A75] truncate">{product.vendor.storeName}</p>
                      <StatusPill
                        status={totalStock > 0 ? 'active' : 'suspended'}
                        label={totalStock > 0 ? 'In stock' : 'Sold out'}
                      />
                    </div>
                    <Link
                      href={`/product/${product.slug}`}
                      className="block text-[15px] font-medium text-[#111111] truncate hover:underline"
                    >
                      {product.title}
                    </Link>
                    <Price amount={product.basePrice} className="text-[15px] font-semibold tabular-nums" />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <AdminButton
                      className="flex-1"
                      size="sm"
                      disabled={totalStock <= 0}
                      onClick={() => handleMoveToCart(product)}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Move to Bag
                    </AdminButton>
                    <AdminButton
                      variant="secondary"
                      size="sm"
                      aria-label="Remove saved item"
                      onClick={() => handleRemove(product.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#9F1239]" />
                    </AdminButton>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
