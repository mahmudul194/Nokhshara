'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { apiFetch } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { ProductSummary } from '@/types/api';

export function QuickViewModal() {
  const slug = useUiStore((s) => s.quickViewSlug);
  const close = useUiStore((s) => s.closeQuickView);
  const openCart = useUiStore((s) => s.openCart);
  const addItem = useCartStore((s) => s.addItem);

  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (!slug) {
      setProduct(null);
      return;
    }
    apiFetch<{ product: ProductSummary }>(`/catalog/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        if (res.product.variants[0]) {
          setSelectedColor(res.product.variants[0].colorName);
          setSelectedSize(res.product.variants[0].sizeLabel);
        }
      })
      .catch(() => setProduct(null));
  }, [slug]);

  const activeVariant =
    product?.variants.find((v) => v.colorName === selectedColor && v.sizeLabel === selectedSize) ||
    product?.variants[0];

  const handleAdd = () => {
    if (!product || !activeVariant) return;
    const avail = Math.max(0, activeVariant.stockQty - activeVariant.reservedQty);
    if (avail <= 0) return;

    addItem({
      variantId: activeVariant.id,
      productId: product.id,
      productSlug: product.slug,
      title: product.title,
      vendorId: product.vendor.id,
      vendorName: product.vendor.storeName,
      vendorSlug: product.vendor.slug,
      colorName: activeVariant.colorName,
      colorHex: activeVariant.colorHex,
      sizeLabel: activeVariant.sizeLabel,
      unitPrice: Number(activeVariant.salePrice ?? activeVariant.price),
      maxStock: avail,
      imageUrl: product.images[0]?.url || '',
      quantity: 1,
    });
    close();
    openCart();
  };

  return (
    <Modal open={Boolean(slug)} onClose={close} title={product?.title || 'Quick View'} maxWidthClass="max-w-2xl">
      {!product ? (
        <div className="py-12 text-center text-sm text-[#71717A]">Loading garment details...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="relative aspect-[3/4] bg-[#F4F3EF]">
            {product.images[0] && (
              <Image
                src={product.images[0].url}
                alt={product.title}
                fill
                sizes="320px"
                className="object-cover"
              />
            )}
          </div>
          <div className="space-y-4">
            <div>
              <p className="kicker text-[#8C6239]">{product.vendor.storeName}</p>
              <h3 className="font-display text-xl font-semibold text-[#141416] mt-1">{product.title}</h3>
              <Price
                amount={activeVariant?.salePrice ?? activeVariant?.price ?? product.basePrice}
                compareAt={activeVariant?.salePrice ? activeVariant.price : null}
                className="text-base mt-2"
              />
            </div>

            <div className="space-y-2">
              <p className="kicker text-[#52525B]">Color: {selectedColor}</p>
              <div className="flex gap-2">
                {Array.from(new Map(product.variants.map((v) => [v.colorName, v])).values()).map((c) => (
                  <button
                    key={c.colorName}
                    type="button"
                    onClick={() => setSelectedColor(c.colorName)}
                    style={{ backgroundColor: c.colorHex }}
                    className={`h-6 w-6 rounded-full border ${
                      selectedColor === c.colorName ? 'ring-2 ring-[#141416] ring-offset-2' : 'border-[#E7E5DF]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="kicker text-[#52525B]">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.variants
                  .filter((v) => v.colorName === selectedColor)
                  .map((v) => {
                    const oos = v.stockQty - v.reservedQty <= 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={oos}
                        onClick={() => setSelectedSize(v.sizeLabel)}
                        className={`h-9 min-w-10 px-3 border text-xs font-medium ${
                          selectedSize === v.sizeLabel
                            ? 'border-[#141416] bg-[#141416] text-white'
                            : 'border-[#E7E5DF] bg-white text-[#141416]'
                        } ${oos ? 'opacity-40 line-through cursor-not-allowed' : ''}`}
                      >
                        {v.sizeLabel}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <Button onClick={handleAdd} className="w-full" size="lg">
                Add to Bag
              </Button>
              <Link
                href={`/product/${product.slug}`}
                onClick={close}
                className="block text-center text-xs text-[#52525B] underline underline-offset-4 pt-1"
              >
                View Full Product Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
