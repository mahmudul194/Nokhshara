'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Price } from '@/components/ui/Price';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';

const FREE_SHIPPING_THRESHOLD = 3500;

export function CartDrawer() {
  const open = useUiStore((s) => s.isCartOpen);
  const close = useUiStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const grouped = items.reduce<Record<string, typeof items>>((acc, item) => {
    const key = item.vendorName;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <Drawer open={open} onClose={close} title={`Shopping Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}>
      <div className="flex h-full flex-col justify-between gap-6">
        <div className="space-y-6">
          {/* Free shipping progress */}
          <div className="border border-[#E7E5DF] bg-white p-3.5 space-y-2">
            <p className="text-xs text-[#52525B]">
              {remaining === 0 ? (
                <span className="text-[#166534] font-medium">Complimentary Express Shipping unlocked</span>
              ) : (
                <>
                  Add <Price amount={remaining} className="text-xs font-medium" /> more for complimentary express shipping
                </>
              )}
            </p>
            <div className="h-1 w-full bg-[#E7E5DF]">
              <div className="h-full bg-[#141416] transition-all duration-300" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {items.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <p className="text-sm text-[#52525B]">Your shopping bag is currently empty.</p>
              <Link
                href="/shop"
                onClick={close}
                className="inline-flex h-10 items-center justify-center bg-[#141416] px-6 text-sm font-medium text-white"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(grouped).map(([vendorName, vendorItems]) => (
                <div key={vendorName} className="space-y-3">
                  <p className="kicker text-[#8C6239] border-b border-[#E7E5DF] pb-1.5">
                    Sold by {vendorName}
                  </p>
                  <div className="space-y-4">
                    {vendorItems.map((item) => (
                      <div key={item.variantId} className="flex gap-3.5">
                        <div className="relative h-24 w-18 shrink-0 bg-[#F4F3EF]">
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <Link
                            href={`/product/${item.productSlug}`}
                            onClick={close}
                            className="block text-sm font-medium text-[#141416] truncate"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-[#71717A]">
                            {item.colorName} / Size {item.sizeLabel}
                          </p>
                          <Price amount={item.unitPrice * item.quantity} className="text-xs" />
                          <div className="flex items-center justify-between pt-1">
                            <div className="inline-flex items-center border border-[#E7E5DF] bg-white">
                              <button
                                type="button"
                                onClick={() => updateQty(item.variantId, item.quantity - 1)}
                                className="p-1.5 text-[#52525B] hover:text-[#141416]"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2.5 text-xs tabular-nums">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.variantId, item.quantity + 1)}
                                className="p-1.5 text-[#52525B] hover:text-[#141416]"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              aria-label="Remove item"
                              className="p-1 text-[#71717A] hover:text-[#9F1239]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E7E5DF] pt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#52525B]">Subtotal</span>
              <Price amount={subtotal} className="text-base font-semibold" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={close}
                className="flex h-11 items-center justify-center border border-[#E7E5DF] bg-white text-sm font-medium text-[#141416] hover:border-[#141416]"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={close}
                className="flex h-11 items-center justify-center bg-[#141416] text-sm font-medium text-white hover:bg-[#27272A]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
