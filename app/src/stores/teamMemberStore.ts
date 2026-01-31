import { create } from 'zustand';
import { api } from '../lib/api';
import { TeamMember, TeamRole } from '../types/schema';

interface TeamMemberStore {
  members: TeamMember[];
  isLoading: boolean;
  error: string | null;
  fetchMembers: (teamId: string) => Promise<void>;
  addMember: (teamId: string, userId: string, role?: TeamRole) => Promise<TeamMember>;
  updateMember: (teamId: string, userId: string, role: TeamRole, permissions?: Record<string, any>) => Promise<void>;
  removeMember: (teamId: string, userId: string) => Promise<void>;
  leaveTeam: (teamId: string) => Promise<void>;
  clearError: () => void;
}

export const useTeamMemberStore = create<TeamMemberStore>((set, get) => ({
  members: [],
  isLoading: false,
  error: null,

  fetchMembers: async (teamId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ members: TeamMember[] }>(`/teams/${teamId}/members`);
      set({ members: response.members, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch members', isLoading: false });
    }
  },

  addMember: async (teamId: string, userId: string, role: TeamRole = 'member') => {
    set({ isLoading: true, error: null });
    try {
      const member = await api<TeamMember>(`/teams/${teamId}/members`, {
        body: { userId, role },
      });
      set((state) => ({
        members: [...state.members, member],
        isLoading: false,
      }));
      return member;
    } catch (error: any) {
      set({ error: error.message || 'Failed to add member', isLoading: false });
      throw error;
    }
  },

  updateMember: async (teamId: string, userId: string, role: TeamRole, permissions?: Record<string, any>) => {
    const previousMembers = get().members;
    set((state) => ({
      members: state.members.map((m) =>
        m.userId === userId ? { ...m, role, ...(permissions && { permissions }) } : m
      ),
    }));

    try {
      const member = await api<TeamMember>(`/teams/${teamId}/members/${userId}`, {
        method: 'PATCH',
        body: { role, ...(permissions && { permissions }) },
      });
      set((state) => ({
        members: state.members.map((m) => (m.userId === userId ? { ...m, ...member } : m)),
      }));
    } catch (error: any) {
      set({ members: previousMembers, error: error.message || 'Failed to update member' });
      throw error;
    }
  },

  removeMember: async (teamId: string, userId: string) => {
    const previousMembers = get().members;
    set((state) => ({
      members: state.members.filter((m) => m.userId !== userId),
    }));

    try {
      await api(`/teams/${teamId}/members/${userId}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ members: previousMembers, error: error.message || 'Failed to remove member' });
      throw error;
    }
  },

  leaveTeam: async (teamId: string) => {
    set({ isLoading: true, error: null });
    try {
      await api(`/teams/${teamId}/leave`, { method: 'POST' });
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to leave team', isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

