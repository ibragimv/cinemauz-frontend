import { create } from 'zustand';

export interface User {
  id: string;
  firstName: string;
  lastName?: string;
  email?: string;
  telegramId?: number;
  age?: number;
  gender?: string;
  photoUrl?: string;
  role: string;
  balance?: number;
  subscription?: {
    plan: string;
    isActive: boolean;
    expiryDate: string | null;
  };
  savedMovies?: string[];
  likedMovies?: string[];
  notificationSettings?: {
    newMovies: boolean;
    system: boolean;
  };
  sessions?: {
    id: string;
    type: string;
    os: string;
    icon: string;
    ip: string;
    lastActive: string;
  }[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean; // Yuklanish holati
  isAuthModalOpen: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setAuthModalOpen: (isOpen: boolean) => void;
  checkAuth: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  toggleMovieStatus: (movieId: string, type: 'save' | 'like') => Promise<void>;
  fetchUser: () => Promise<void>;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api') + '/auth';

import { useNotificationStore } from './useNotificationStore';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  loading: true,
  isAuthModalOpen: false,

  login: (user, token) => {
    localStorage.setItem('auth_token', token);
    set({ user, token, isAuthModalOpen: false, loading: false });
    useNotificationStore.getState().showNotification(`Xush kelibsiz, ${user.firstName}!`, 'success');
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    set({ user: null, token: null, loading: false });
    window.location.href = '/';
  },

  setAuthModalOpen: (isOpen) => set({ isAuthModalOpen: isOpen }),

  fetchUser: async () => {
    const { token, user: currentUser } = get();
    if (!token) {
      set({ loading: false, user: null });
      return;
    }

    // Agar allaqachon yuklanayotgan bo'lsa, qaytib ketamiz
    // Lekin hozircha buni oddiyroq qilamiz

    try {
      const res = await fetch(`${API_BASE}/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const user = await res.json();
        // Faqat ma'lumotlar haqiqatda o'zgargan bo'lsagina set qilamiz
        // Lekin obyekt bo'lgani uchun stringify bilan solishtiramiz (oddiy yo'l)
        if (JSON.stringify(user) !== JSON.stringify(currentUser)) {
          console.log("👤 [Auth] User ma'lumotlari yangilandi");
          set({ user });
        }
      } else if (res.status === 401) {
        get().logout();
      }
    } catch (e) {
      console.error("Fetch user error:", e);
    } finally {
      set({ loading: false });
    }
  },

  checkAuth: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (token) {
      set({ token });
      await get().fetchUser();
    } else {
      set({ loading: false, user: null });
    }
  },

  updateProfile: async (data) => {
    const { token } = get();
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE}/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const updatedUser = await res.json();
        set({ user: updatedUser });
        useNotificationStore.getState().showNotification("Profil muvaffaqiyatli yangilandi", 'success');
      }
    } catch (e) {
      console.error("Update profile fetch error:", e);
      useNotificationStore.getState().showNotification("Server bilan bog'lanishda xatolik", 'error');
    }
  },

  toggleMovieStatus: async (movieId, type) => {
    const { token, user } = get();
    if (!token || !user) {
      set({ isAuthModalOpen: true });
      return;
    }

    const isAdded = type === 'save'
      ? user.savedMovies?.includes(movieId)
      : user.likedMovies?.includes(movieId);

    try {
      const res = await fetch(`${API_BASE}/toggle-movie`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ movieId, type })
      });
      if (res.ok) {
        await get().fetchUser();
        useNotificationStore.getState().showNotification(
          isAdded
            ? `${type === 'save' ? 'Saqlanganlardan' : 'Yoqtirilganlardan'} o'chirildi`
            : `${type === 'save' ? 'Saqlanganlarga' : 'Yoqtirilganlarga'} qo'shildi`,
          'success'
        );
      }
    } catch (e) {
      console.error("Toggle movie status error:", e);
      useNotificationStore.getState().showNotification("Xatolik yuz berdi", 'error');
    }
  }
}));
