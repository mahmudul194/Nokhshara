'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { ProductSummary } from '@/types/api';

export default function CustomerWishlistPage() {
  const queryClient = useQueryClient();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUiStore((s) => s.openCart);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['customer-wishlist'],
    queryFn: () => apiFetch<Array<{ id: string; product: ProductSummary }>>('/customer/wishlist'),
  });

  const handleClearOos = async () => {
    await apiFetch('/customer/wishlist/clear-oos', { method: 'POST' });
    await queryClient.invalidateQueries({ queryKey: ['customer-wishlist'] });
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="kicker text-[#8C6239]">SAVED WARDROBE</p>
          <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">
            Wishlist ({items.length})
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={handleClearOos}>
          Clear Out-of-Stock
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#71717A]">Loading wishlist...</p>
      ) : items.length === 0 ? (
        <div className="border border-[#E7E5DF] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[#52525B]">Your saved wishlist is empty.</p>
          <Link href="/shop" className="inline-flex h-10 items-center bg-[#141416] px-6 text-sm text-white">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(({ id, product }) => (
            <div key={id} className="border border-[#E7E5DF] bg-white p-4 space-y-3">
              <div className="relative aspect-[3/4] bg-[#F4F3EF]">
                {product.images[0] && (
                  <Image src={product.images[0].url} alt={product.title} fill sizes="300px" className="object-cover" />
                )}
              </div>
              <p className="text-sm font-medium text-[#141416] truncate">{product.title}</p>
              <Price amount={product.basePrice} className="text-sm" />
              <Button onClick={() => handleMoveToCart(product)} className="w-full" size="sm">
                Move to Cart
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
