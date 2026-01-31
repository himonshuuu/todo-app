import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import { api } from '../lib/api';
import { User } from '../types/schema';
import { useUserStore } from './userStore';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const TOKEN_KEY = 'auth_token';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ user: User; token: string }>('/auth/login', {
        body: { email, password },
      });
      await SecureStore.setItemAsync(TOKEN_KEY, response.token);
      set({ user: response.user, isLoading: false });
      useUserStore.setState({ user: response.user });
      router.replace('/(tabs)/home');
    } catch (error: any) {
      set({ error: error.message || 'Login failed', isLoading: false });
      throw error;
    }
  },

  register: async (name, username, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ user: User; token: string }>('/auth/register', {
        body: { name, username, email, password },
      });
      await SecureStore.setItemAsync(TOKEN_KEY, response.token);
      set({ user: response.user, isLoading: false });
      useUserStore.setState({ user: response.user });
      router.replace('/(tabs)/home');
    } catch (error: any) {
      set({ error: error.message || 'Registration failed', isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      try {
        await api('/auth/logout', { method: 'POST' });
      } catch (e) {
        // ignore error on logout
      }

      await SecureStore.deleteItemAsync(TOKEN_KEY);
      set({ user: null, isLoading: false });
      router.replace('/(auth)/login');
    } catch (error: any) {
      console.error('Logout failed', error);
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      set({ user: null, isLoading: false });
      router.replace('/(auth)/login');
    }
  },

}));
