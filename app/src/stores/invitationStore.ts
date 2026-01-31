import { create } from 'zustand';
import { api } from '../lib/api';
import { TeamInvitation, TeamRole } from '../types/schema';

interface InvitationStore {
  invitations: TeamInvitation[];
  teamInvitations: TeamInvitation[];
  isLoading: boolean;
  error: string | null;
  fetchMyInvitations: () => Promise<void>;
  fetchTeamInvitations: (teamId: string) => Promise<void>;
  createInvitation: (teamId: string, data: { email?: string; userId?: string; role?: TeamRole }) => Promise<TeamInvitation>;
  acceptInvitation: (invitationId: string) => Promise<void>;
  declineInvitation: (invitationId: string) => Promise<void>;
  deleteInvitation: (invitationId: string) => Promise<void>;
  verifyInvitation: (token: string) => Promise<TeamInvitation | null>;
  clearError: () => void;
}

export const useInvitationStore = create<InvitationStore>((set, get) => ({
  invitations: [],
  teamInvitations: [],
  isLoading: false,
  error: null,

  fetchMyInvitations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ invitations: TeamInvitation[] }>('/invitations/me');
      set({ invitations: response.invitations, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch invitations', isLoading: false });
    }
  },

  fetchTeamInvitations: async (teamId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ invitations: TeamInvitation[] }>(`/teams/${teamId}/invitations`);
      set({ teamInvitations: response.invitations, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch team invitations', isLoading: false });
    }
  },

  createInvitation: async (teamId: string, data) => {
    set({ isLoading: true, error: null });
    try {
      const invitation = await api<TeamInvitation>(`/teams/${teamId}/invitations`, {
        body: data,
      });
      set((state) => ({
        teamInvitations: [...state.teamInvitations, invitation],
        isLoading: false,
      }));
      return invitation;
    } catch (error: any) {
      set({ error: error.message || 'Failed to create invitation', isLoading: false });
      throw error;
    }
  },

  acceptInvitation: async (invitationId: string) => {
    set({ isLoading: true, error: null });
    try {
      await api(`/invitations/${invitationId}/accept`, { method: 'POST' });
      set((state) => ({
        invitations: state.invitations.filter((i) => i.id !== invitationId),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message || 'Failed to accept invitation', isLoading: false });
      throw error;
    }
  },

  declineInvitation: async (invitationId: string) => {
    set({ isLoading: true, error: null });
    try {
      await api(`/invitations/${invitationId}/decline`, { method: 'POST' });
      set((state) => ({
        invitations: state.invitations.filter((i) => i.id !== invitationId),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message || 'Failed to decline invitation', isLoading: false });
      throw error;
    }
  },

  deleteInvitation: async (invitationId: string) => {
    const previousInvitations = get().teamInvitations;
    set((state) => ({
      teamInvitations: state.teamInvitations.filter((i) => i.id !== invitationId),
    }));

    try {
      await api(`/invitations/${invitationId}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ teamInvitations: previousInvitations, error: error.message || 'Failed to delete invitation' });
      throw error;
    }
  },

  verifyInvitation: async (token: string) => {
    set({ isLoading: true, error: null });
    try {
      const invitation = await api<TeamInvitation>(`/invitations/verify/${token}`);
      set({ isLoading: false });
      return invitation;
    } catch (error: any) {
      set({ error: error.message || 'Invalid or expired invitation', isLoading: false });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));

