import { create } from 'zustand';
import { api } from '../lib/api';
import { Comment } from '../types/schema';

interface CommentStore {
  comments: Comment[];
  isLoading: boolean;
  error: string | null;
  fetchComments: (taskId: string) => Promise<void>;
  createComment: (taskId: string, content: string) => Promise<Comment>;
  updateComment: (commentId: string, content: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  clearComments: () => void;
  clearError: () => void;
}

export const useCommentStore = create<CommentStore>((set, get) => ({
  comments: [],
  isLoading: false,
  error: null,

  fetchComments: async (taskId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api<{ comments: Comment[] }>(`/tasks/${taskId}/comments`);
      set({ comments: response.comments, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch comments', isLoading: false });
    }
  },

  createComment: async (taskId: string, content: string) => {
    set({ isLoading: true, error: null });
    try {
      const comment = await api<Comment>(`/tasks/${taskId}/comments`, {
        body: { content },
      });
      set((state) => ({
        comments: [...state.comments, comment],
        isLoading: false,
      }));
      return comment;
    } catch (error: any) {
      set({ error: error.message || 'Failed to create comment', isLoading: false });
      throw error;
    }
  },

  updateComment: async (commentId: string, content: string) => {
    const previousComments = get().comments;
    set((state) => ({
      comments: state.comments.map((c) =>
        c.id === commentId ? { ...c, content } : c
      ),
    }));

    try {
      const comment = await api<Comment>(`/comments/${commentId}`, {
        method: 'PATCH',
        body: { content },
      });
      set((state) => ({
        comments: state.comments.map((c) => (c.id === commentId ? { ...c, ...comment } : c)),
      }));
    } catch (error: any) {
      set({ comments: previousComments, error: error.message || 'Failed to update comment' });
      throw error;
    }
  },

  deleteComment: async (commentId: string) => {
    const previousComments = get().comments;
    set((state) => ({
      comments: state.comments.filter((c) => c.id !== commentId),
    }));

    try {
      await api(`/comments/${commentId}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ comments: previousComments, error: error.message || 'Failed to delete comment' });
      throw error;
    }
  },

  clearComments: () => set({ comments: [] }),
  clearError: () => set({ error: null }),
}));

