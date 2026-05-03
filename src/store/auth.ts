import { create } from 'zustand';
import { setTokens, clearTokens, getTokens, setVendor, getVendor, clearVendor } from '../utils/storage';
import type { Vendor } from '../api/auth';

type AuthState = {
  vendor: Vendor | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (vendor: Vendor, tokens: { access: string; refresh: string }) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  vendor: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (vendor, tokens) => {
    await Promise.all([setTokens(tokens), setVendor(vendor)]);
    set({ vendor, isAuthenticated: true });
  },

  logout: async () => {
    try {
      const { authApi } = await import('../api/auth');
      await authApi.logout();
    } catch {
      // ignore — tokens still cleared below
    }
    await Promise.all([clearTokens(), clearVendor()]);
    set({ vendor: null, isAuthenticated: false });
  },

  hydrate: async () => {
    try {
      const { access } = await getTokens();
      if (access) {
        const vendor = await getVendor<Vendor>();
        set({ isAuthenticated: true, vendor, isLoading: false });
      } else {
        set({ isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ isAuthenticated: false, isLoading: false });
    }
  },
}));
