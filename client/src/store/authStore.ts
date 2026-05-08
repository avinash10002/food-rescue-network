import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import axios from "@/lib/axios";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

interface User {
  _id: string;
  name: string;
  email: string;
  role: "donor" | "ngo" | "volunteer" | "admin";
  avatar?: string;
  impactScore?: number;
  totalDonations?: number;
  totalDeliveries?: number;
  mealsServed?: number;
  badges?: Array<{ name: string; icon: string; earnedAt: string }>;
  location?: { address?: string; coordinates?: number[] };
  orgName?: string;
  phone?: string;
  availability?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  hasHydrated: boolean;
  setAuth: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  fetchMe: () => Promise<void>;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isLoading: false,
      hasHydrated: false,

      setAuth: (user, token, refreshToken) => {
        set({ user, token, refreshToken });
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      },

      logout: () => {
        set({ user: null, token: null, refreshToken: null });
        delete axios.defaults.headers.common["Authorization"];
      },

      updateUser: (updates) => {
        set((state) => ({ user: state.user ? { ...state.user, ...updates } : null }));
      },

      fetchMe: async () => {
        try {
          set({ isLoading: true });
          const { data } = await axios.get("/auth/me");
          set({ user: data.user });
        } catch {
          get().logout();
        } finally {
          set({ isLoading: false });
        }
      },

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "frn-auth",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? localStorage : noopStorage
      ),
      partialize: (state) => ({ user: state.user, token: state.token, refreshToken: state.refreshToken }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
