'use client';

import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { SafeImage } from '@/components/ui/SafeImage';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { DURATION, EASE_OUT_EXPO, STAGGER } from '@/lib/motion';

const FREE_SHIPPING_THRESHOLD = 3500;

export function CartDrawer() {
  const isOpen = useUiStore((s) => s.isCartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <Drawer open={isOpen} onClose={closeCart} title="Shopping Bag">
      <div className="flex flex-col h-full justify-between gap-6">
        <div className="space-y-6">
          <div className="border border-[#D2CFC5] bg-[#FFFFFF] p-4 space-y-2">
            <div className="flex justify-between text-[13px] font-medium text-[#111111]">
              <span>
                {remaining === 0
                  ? 'Complimentary express shipping unlocked'
                  : 'Add more for complimentary express shipping'}
              </span>
              <span className="tabular-nums text-[#1B3B2B]">{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#EAE8E1] overflow-hidden">
              <m.div
                initial={false}
                animate={{ scaleX: progress / 100 }}
                transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full bg-[#1B3B2B]"
              />
            </div>
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-display text-3xl text-[#111111]">Your bag is empty</p>
              <p className="text-[15px] text-[#4A4A48]">
                Explore small-batch garments from independent ateliers.
              </p>
              <Link href="/shop" onClick={closeCart} className="inline-block">
                <Button variant="primary">Browse Archive</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#D2CFC5]">
              <AnimatePresence initial={false}>
                {items.map((item, idx) => (
                  <m.div
                    key={item.variantId}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={{
                      duration: DURATION.ui,
                      delay: Math.min(idx, 6) * STAGGER.list,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="py-4 flex gap-4"
                  >
                    <div className="relative w-20 aspect-[3/4] bg-[#EAE8E1] shrink-0 overflow-hidden">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="kicker text-[#4A4A48] truncate">{item.vendorName}</p>
                        <Link
                          href={`/product/${item.productSlug}`}
                          onClick={closeCart}
                          className="text-[16px] font-medium text-[#111111] hover:text-[#1B3B2B] line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[14px] text-[#4A4A48] mt-0.5">
                          {item.colorName} / Size {item.sizeLabel}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#D2CFC5] bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() => updateQty(item.variantId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="h-9 w-9 flex items-center justify-center hover:bg-[#EAE8E1] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-[14px] tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.variantId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="h-9 w-9 flex items-center justify-center hover:bg-[#EAE8E1] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <Price amount={item.unitPrice * item.quantity} className="text-[16px] font-medium" />
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label="Remove item"
                            className="text-[#686865] hover:text-[#B71C1C] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </m.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#D2CFC5] pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[15px] text-[#4A4A48]">Subtotal</span>
              <Price amount={subtotal} className="font-display text-2xl text-[#111111]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={closeCart}>
                <Button variant="outline" className="w-full">View Bag</Button>
              </Link>
              <Link href="/checkout" onClick={closeCart}>
                <Button variant="primary" className="w-full">Checkout</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
