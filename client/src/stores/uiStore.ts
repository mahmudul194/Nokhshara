import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CurrencyCode } from '@/lib/currency';

interface UiState {
  currency: CurrencyCode;
  language: 'EN' | 'BN';
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewSlug: string | null;
  setCurrency: (currency: CurrencyCode) => void;
  setLanguage: (lang: 'EN' | 'BN') => void;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      currency: 'BDT',
      language: 'EN',
      isCartOpen: false,
      isSearchOpen: false,
      quickViewSlug: null,
      setCurrency: (currency) => set({ currency }),
      setLanguage: (language) => set({ language }),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      openSearch: () => set({ isSearchOpen: true }),
      closeSearch: () => set({ isSearchOpen: false }),
      openQuickView: (slug) => set({ quickViewSlug: slug }),
      closeQuickView: () => set({ quickViewSlug: null }),
    }),
    {
      name: 'rosher-ui-prefs',
      partialize: (state) => ({ currency: state.currency, language: state.language }),
    },
  ),
);
