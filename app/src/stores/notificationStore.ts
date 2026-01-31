import { create } from 'zustand';
import { api } from '../lib/api';
import { Notification } from '../types/schema';

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  fetchNotifications: (unreadOnly?: boolean, offset?: number, limit?: number) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  clearError: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  total: 0,
  hasMore: false,
  isLoading: false,
  error: null,

  fetchNotifications: async (unreadOnly = false, offset = 0, limit = 50) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (unreadOnly) params.append('read', 'false');
      params.append('offset', String(offset));
      params.append('limit', String(limit));

      const response = await api<{ notifications: Notification[]; unreadCount: number; total: number; hasMore: boolean }>(
        `/notifications?${params.toString()}`
      );

      set({
        notifications: offset === 0 ? response.notifications : [...get().notifications, ...response.notifications],
        unreadCount: response.unreadCount,
        total: response.total,
        hasMore: response.hasMore,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch notifications', isLoading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const response = await api<{ count: number }>('/notifications/count');
      set({ unreadCount: response.count });
    } catch (error: any) {
      console.error('Failed to fetch unread count:', error);
    }
  },

  markAsRead: async (notificationId: string) => {
    const previousNotifications = get().notifications;
    const previousUnreadCount = get().unreadCount;
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true, readAt: new Date().toISOString() } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));

    try {
      await api(`/notifications/${notificationId}/read`, { method: 'PATCH' });
    } catch (error: any) {
      set({ notifications: previousNotifications, unreadCount: previousUnreadCount, error: error.message || 'Failed to mark as read' });
      throw error;
    }
  },

  markAllAsRead: async () => {
    const previousNotifications = get().notifications;
    const previousUnreadCount = get().unreadCount;
    const now = new Date().toISOString();
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true, readAt: now })),
      unreadCount: 0,
    }));

    try {
      await api('/notifications/mark-all-read', { method: 'PATCH' });
    } catch (error: any) {
      set({ notifications: previousNotifications, unreadCount: previousUnreadCount, error: error.message || 'Failed to mark all as read' });
      throw error;
    }
  },

  deleteNotification: async (notificationId: string) => {
    const previousNotifications = get().notifications;
    const previousTotal = get().total;
    const previousUnreadCount = get().unreadCount;
    const notification = previousNotifications.find((n) => n.id === notificationId);

    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== notificationId),
      total: state.total - 1,
      unreadCount: notification && !notification.read ? state.unreadCount - 1 : state.unreadCount,
    }));

    try {
      await api(`/notifications/${notificationId}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ notifications: previousNotifications, total: previousTotal, unreadCount: previousUnreadCount, error: error.message || 'Failed to delete notification' });
      throw error;
    }
  },

  clearAllNotifications: async () => {
    const previousNotifications = get().notifications;
    const previousTotal = get().total;
    const previousUnreadCount = get().unreadCount;
    set({ notifications: [], total: 0, unreadCount: 0 });

    try {
      await api('/notifications/clear-all', { method: 'DELETE' });
    } catch (error: any) {
      set({ notifications: previousNotifications, total: previousTotal, unreadCount: previousUnreadCount, error: error.message || 'Failed to clear notifications' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
