import { create } from 'zustand';
import { apiFetch } from '@/lib/api';
import type { AuthUser } from '@/types/api';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  fetchMe: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  setUser: (user) => set({ user }),
  fetchMe: async () => {
    set({ loading: true });
    try {
      const user = await apiFetch<AuthUser>('/auth/me');
      set({ user, loading: false });
      return user;
    } catch {
      if (!get().user) {
        set({ user: null, loading: false });
      } else {
        set({ loading: false });
      }
      return get().user;
    }
  },
  logout: async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      set({ user: null });
    }
  },
}));
