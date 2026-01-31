import { create } from 'zustand';
import { api } from '../lib/api';
import { Team, TeamStats } from '../types/schema';

interface TeamStore {
  teams: Team[];
  currentTeam: Team | null;
  currentTeamStats: TeamStats | null;
  isLoading: boolean;
  error: string | null;
  fetchTeams: () => Promise<void>;
  fetchTeam: (id: string) => Promise<Team | null>;
  fetchTeamStats: (id: string) => Promise<TeamStats | null>;
  createTeam: (data: { name: string; color?: string; description?: string; avatar?: string; isPublic?: boolean }) => Promise<Team>;
  updateTeam: (id: string, updates: Partial<Team>) => Promise<void>;
  deleteTeam: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useTeamStore = create<TeamStore>((set, get) => ({
  teams: [],
  currentTeam: null,
  currentTeamStats: null,
  isLoading: false,
  error: null,

  fetchTeams: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ teams: Team[] }>('/teams');
      set({ teams: response.teams, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch teams', isLoading: false });
    }
  },

  fetchTeam: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const team = await api<Team>(`/teams/${id}`);
      set({ currentTeam: team, isLoading: false });
      return team;
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch team', isLoading: false });
      return null;
    }
  },

  fetchTeamStats: async (id: string) => {
    try {
      const stats = await api<TeamStats>(`/teams/${id}/stats`);
      set({ currentTeamStats: stats });
      return stats;
    } catch (error: any) {
      console.error('Failed to fetch team stats:', error);
      return null;
    }
  },

  createTeam: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const team = await api<Team>('/teams', { body: data });
      set((state) => ({
        teams: [...state.teams, team],
        isLoading: false,
      }));
      return team;
    } catch (error: any) {
      set({ error: error.message || 'Failed to create team', isLoading: false });
      throw error;
    }
  },

  updateTeam: async (id, updates) => {
    const previousTeams = get().teams;
    set((state) => ({
      teams: state.teams.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));

    try {
      const team = await api<Team>(`/teams/${id}`, {
        method: 'PATCH',
        body: updates,
      });
      set((state) => ({
        teams: state.teams.map((t) => (t.id === id ? { ...t, ...team } : t)),
        currentTeam: state.currentTeam?.id === id ? { ...state.currentTeam, ...team } : state.currentTeam,
      }));
    } catch (error: any) {
      set({ teams: previousTeams, error: error.message || 'Failed to update team' });
      throw error;
    }
  },

  deleteTeam: async (id) => {
    const previousTeams = get().teams;
    set((state) => ({
      teams: state.teams.filter((t) => t.id !== id),
      currentTeam: state.currentTeam?.id === id ? null : state.currentTeam,
    }));

    try {
      await api(`/teams/${id}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ teams: previousTeams, error: error.message || 'Failed to delete team' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
