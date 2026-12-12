import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch } from '@/lib/api';

export interface CartItemLocal {
  variantId: string;
  productId: string;
  productSlug: string;
  title: string;
  vendorId: string;
  vendorName: string;
  vendorSlug: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  unitPrice: number;
  maxStock: number;
  imageUrl: string;
  quantity: number;
}

interface CartState {
  items: CartItemLocal[];
  savedForLater: CartItemLocal[];
  addItem: (item: CartItemLocal) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  saveForLater: (variantId: string) => void;
  moveToCart: (variantId: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemLocal[]) => void;
  syncGuestCartOnLogin: () => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      savedForLater: [],
      addItem: (incoming) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === incoming.variantId);
          if (existing) {
            const nextQty = Math.min(existing.quantity + incoming.quantity, incoming.maxStock);
            return {
              items: state.items.map((i) =>
                i.variantId === incoming.variantId ? { ...i, quantity: nextQty } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...incoming, quantity: Math.min(incoming.quantity, Math.max(1, incoming.maxStock)) },
            ],
          };
        }),
      updateQty: (variantId, qty) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: Math.max(1, Math.min(qty, i.maxStock)) }
                : i,
            )
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      saveForLater: (variantId) =>
        set((state) => {
          const target = state.items.find((i) => i.variantId === variantId);
          if (!target) return state;
          return {
            items: state.items.filter((i) => i.variantId !== variantId),
            savedForLater: [...state.savedForLater.filter((s) => s.variantId !== variantId), target],
          };
        }),
      moveToCart: (variantId) =>
        set((state) => {
          const target = state.savedForLater.find((i) => i.variantId === variantId);
          if (!target) return state;
          return {
            savedForLater: state.savedForLater.filter((i) => i.variantId !== variantId),
            items: [...state.items, target],
          };
        }),
      clearCart: () => set({ items: [] }),
      setItems: (items) => set({ items }),
      syncGuestCartOnLogin: async () => {
        const guestItems = get().items.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        }));
        try {
          const res = await apiFetch<{ items: CartItemLocal[] }>('/cart/sync', {
            method: 'POST',
            body: JSON.stringify({ items: guestItems }),
          });
          if (res?.items) {
            set({ items: res.items });
          }
        } catch {
          // Safe fallback if cart sync endpoint isn't reached yet
        }
      },
    }),
    {
      name: 'rosher-cart-storage',
    },
  ),
);
