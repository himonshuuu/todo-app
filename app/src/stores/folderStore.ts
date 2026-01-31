import { create } from 'zustand';
import { api } from '../lib/api';
import { Folder } from '../types/schema';

interface FolderStore {
  folders: Folder[];
  currentFolder: Folder | null;
  isLoading: boolean;
  error: string | null;
  fetchFolders: (teamId?: string) => Promise<void>;
  fetchFolder: (id: string) => Promise<Folder | null>;
  createFolder: (data: { title: string; color?: string; icon?: string; description?: string; teamId?: string }) => Promise<Folder>;
  updateFolder: (id: string, updates: Partial<Folder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  reorderFolders: (orders: Array<{ id: string; position: number }>) => Promise<void>;
  clearError: () => void;
}

export const useFolderStore = create<FolderStore>((set, get) => ({
  folders: [],
  currentFolder: null,
  isLoading: false,
  error: null,

  fetchFolders: async (teamId?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params = teamId ? `?teamId=${teamId}` : '';
      const response = await api<{ folders: Folder[] }>(`/folders${params}`);
      set({ folders: response.folders, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch folders', isLoading: false });
    }
  },

  fetchFolder: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const folder = await api<Folder>(`/folders/${id}`);
      set({ currentFolder: folder, isLoading: false });
      return folder;
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch folder', isLoading: false });
      return null;
    }
  },

  createFolder: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const folder = await api<Folder>('/folders', { body: data });
      set((state) => ({
        folders: [...state.folders, folder],
        isLoading: false,
      }));
      return folder;
    } catch (error: any) {
      set({ error: error.message || 'Failed to create folder', isLoading: false });
      throw error;
    }
  },

  updateFolder: async (id, updates) => {
    const previousFolders = get().folders;
    set((state) => ({
      folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    }));

    try {
      const folder = await api<Folder>(`/folders/${id}`, {
        method: 'PATCH',
        body: updates,
      });
      set((state) => ({
        folders: state.folders.map((f) => (f.id === id ? { ...f, ...folder } : f)),
        currentFolder: state.currentFolder?.id === id ? { ...state.currentFolder, ...folder } : state.currentFolder,
      }));
    } catch (error: any) {
      set({ folders: previousFolders, error: error.message || 'Failed to update folder' });
      throw error;
    }
  },

  deleteFolder: async (id) => {
    const previousFolders = get().folders;
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
      currentFolder: state.currentFolder?.id === id ? null : state.currentFolder,
    }));

    try {
      await api(`/folders/${id}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ folders: previousFolders, error: error.message || 'Failed to delete folder' });
      throw error;
    }
  },

  reorderFolders: async (orders) => {
    const previousFolders = get().folders;
    
    // Optimistically update positions
    set((state) => ({
      folders: state.folders.map((f) => {
        const order = orders.find((o) => o.id === f.id);
        return order ? { ...f, position: order.position } : f;
      }).sort((a, b) => a.position - b.position),
    }));

    try {
      await api('/folders/reorder', {
        method: 'PATCH',
        body: { orders },
      });
    } catch (error: any) {
      set({ folders: previousFolders, error: error.message || 'Failed to reorder folders' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
