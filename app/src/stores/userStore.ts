import { create } from 'zustand';
import { User, UserPublic, UserSettings } from '../types/schema';
import { api } from '../lib/api';

interface UserStore {
  user: User | null;
  searchResults: UserPublic[];
  isLoading: boolean;
  error: string | null;
  fetchUser: () => Promise<void>;
  getUser: (userId: string) => Promise<UserPublic | null>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateSettings: (settings: UserSettings) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  searchUsers: (query: string, limit?: number) => Promise<UserPublic[]>;
  clearError: () => void;
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  searchResults: [],
  isLoading: false,
  error: null,

  fetchUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await api<User>('/users/me');

      set({ user, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch user', isLoading: false });
    }
  },

  getUser: async (userId: string) => {
    try {
      const user = await api<UserPublic>(`/users/${userId}`);
      return user;
    } catch (error: any) {
      console.error('Failed to get user:', error);
      return null;
    }
  },

  updateUser: async (updates: Partial<User>) => {
    const user = get().user;
    if (!user) return;

    const previousUser = user;
    set({ user: { ...user, ...updates } });

    try {
      const updatedUser = await api<User>('/users/me', {
        method: 'PATCH',
        body: updates,
      });
      set({ user: updatedUser });
    } catch (error: any) {
      set({ user: previousUser, error: error.message || 'Failed to update user' });
      throw error;
    }
  },

  deleteAccount: async () => {
    const user = get().user;
    if (!user) return;

    set({ isLoading: true, error: null });
    try {
      await api('/users/me', { method: 'DELETE' });
      set({ user: null, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to delete account', isLoading: false });
      throw error;
    }
  },

  updateSettings: async (settings: UserSettings) => {
    const user = get().user;
    if (!user) return;

    try {
      // Use updateUser endpoint as settings is part of user profile
      const updatedUser = await api<User>('/users/me', {
        method: 'PATCH',
        body: { settings },
      });
      set({ user: updatedUser });
    } catch (error: any) {
      set({ error: error.message || 'Failed to update settings' });
      throw error;
    }
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    set({ isLoading: true, error: null });
    try {
      await api('/users/me/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
      });
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to change password', isLoading: false });
      throw error;
    }
  },

  searchUsers: async (query: string, limit = 10) => {
    try {
      const users = await api<{ users: UserPublic[] }>(
        `/users/search?query=${encodeURIComponent(query)}&limit=${limit}`
      );
      set({ searchResults: users.users });
      return users.users;
    } catch (error: any) {
      console.error('Failed to search users:', error);
      return [];
    }
  },

  clearError: () => set({ error: null }),
}));
