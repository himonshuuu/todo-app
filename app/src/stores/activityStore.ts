import { create } from 'zustand';
import { api } from '../lib/api';
import { Activity } from '../types/schema';

interface ActivityStore {
  activities: Activity[];
  taskActivities: Activity[];
  teamActivities: Activity[];
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  fetchActivities: (entityType?: string, entityId?: string, offset?: number, limit?: number) => Promise<void>;
  fetchTaskActivities: (taskId: string, offset?: number, limit?: number) => Promise<void>;
  fetchTeamActivities: (teamId: string, offset?: number, limit?: number) => Promise<void>;
  clearActivities: () => void;
  clearError: () => void;
}

export const useActivityStore = create<ActivityStore>((set, get) => ({
  activities: [],
  taskActivities: [],
  teamActivities: [],
  total: 0,
  hasMore: false,
  isLoading: false,
  error: null,

  fetchActivities: async (entityType?: string, entityId?: string, offset = 0, limit = 50) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (entityType) params.append('entityType', entityType);
      if (entityId) params.append('entityId', entityId);
      params.append('offset', String(offset));
      params.append('limit', String(limit));

      const response = await api<{ activities: Activity[]; total: number; hasMore: boolean }>(
        `/activities?${params.toString()}`
      );
      
      set({
        activities: offset === 0 ? response.activities : [...get().activities, ...response.activities],
        total: response.total,
        hasMore: response.hasMore,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch activities', isLoading: false });
    }
  },

  fetchTaskActivities: async (taskId: string, offset = 0, limit = 50) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ activities: Activity[]; total: number; hasMore: boolean }>(
        `/tasks/${taskId}/activities?offset=${offset}&limit=${limit}`
      );
      
      set({
        taskActivities: offset === 0 ? response.activities : [...get().taskActivities, ...response.activities],
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch task activities', isLoading: false });
    }
  },

  fetchTeamActivities: async (teamId: string, offset = 0, limit = 50) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ activities: Activity[]; total: number; hasMore: boolean }>(
        `/teams/${teamId}/activities?offset=${offset}&limit=${limit}`
      );
      
      set({
        teamActivities: offset === 0 ? response.activities : [...get().teamActivities, ...response.activities],
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch team activities', isLoading: false });
    }
  },

  clearActivities: () => set({ activities: [], taskActivities: [], teamActivities: [] }),
  clearError: () => set({ error: null }),
}));

