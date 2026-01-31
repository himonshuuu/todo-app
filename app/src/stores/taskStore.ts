import { create } from 'zustand';
import { api } from '../lib/api';
import { Task, CreateTaskInput, UpdateTaskInput, TaskSummary, TaskStatus } from '../types/schema';

interface TaskFilters {
  folderId?: string;
  teamId?: string;
  status?: string;
  priority?: string;
  assignedToId?: string;
  completed?: boolean;
  search?: string;
  sortBy?: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
}

interface TaskStore {
  tasks: Task[];
  currentTask: Task | null;
  upcomingTasks: TaskSummary[];
  overdueTasks: TaskSummary[];
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  filters: TaskFilters;
  
  fetchTasks: (filters?: TaskFilters, offset?: number, limit?: number) => Promise<void>;
  fetchTask: (id: string) => Promise<Task | null>;
  fetchUpcomingTasks: (days?: number) => Promise<void>;
  fetchOverdueTasks: () => Promise<void>;
  createTask: (data: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  uncompleteTask: (id: string) => Promise<void>;
  duplicateTask: (id: string) => Promise<Task>;
  reorderTasks: (orders: Array<{ id: string; position: number; folderId?: string }>) => Promise<void>;
  setFilters: (filters: TaskFilters) => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  currentTask: null,
  upcomingTasks: [],
  overdueTasks: [],
  total: 0,
  hasMore: false,
  isLoading: false,
  error: null,
  filters: {},

  fetchTasks: async (filters?: TaskFilters, offset = 0, limit = 50) => {
    set({ isLoading: true, error: null });
    try {
      const currentFilters = filters || get().filters;
      const params = new URLSearchParams();
      
      if (currentFilters.folderId) params.append('folderId', currentFilters.folderId);
      if (currentFilters.teamId) params.append('teamId', currentFilters.teamId);
      if (currentFilters.status) params.append('status', currentFilters.status);
      if (currentFilters.priority) params.append('priority', currentFilters.priority);
      if (currentFilters.assignedToId) params.append('assignedToId', currentFilters.assignedToId);
      if (currentFilters.completed !== undefined) params.append('completed', String(currentFilters.completed));
      if (currentFilters.search) params.append('search', currentFilters.search);
      if (currentFilters.sortBy) params.append('sortBy', currentFilters.sortBy);
      if (currentFilters.sortOrder) params.append('sortOrder', currentFilters.sortOrder);
      params.append('offset', String(offset));
      params.append('limit', String(limit));

      const response = await api<{ tasks: Task[]; total: number; hasMore: boolean }>(
        `/tasks?${params.toString()}`
      );
      
      set({
        tasks: offset === 0 ? response.tasks : [...get().tasks, ...response.tasks],
        total: response.total,
        hasMore: response.hasMore,
        isLoading: false,
        filters: currentFilters,
      });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch tasks', isLoading: false });
    }
  },

  fetchTask: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const task = await api<Task>(`/tasks/${id}`);
      set({ currentTask: task, isLoading: false });
      return task;
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch task', isLoading: false });
      return null;
    }
  },

  fetchUpcomingTasks: async (days = 7) => {
    try {
      const response = await api<{ tasks: TaskSummary[] }>(`/tasks/upcoming?days=${days}`);
      set({ upcomingTasks: response.tasks });
    } catch (error: any) {
      console.error('Failed to fetch upcoming tasks:', error);
    }
  },

  fetchOverdueTasks: async () => {
    try {
      const response = await api<{ tasks: TaskSummary[] }>('/tasks/overdue');
      set({ overdueTasks: response.tasks });
    } catch (error: any) {
      console.error('Failed to fetch overdue tasks:', error);
    }
  },

  createTask: async (data: CreateTaskInput) => {
    set({ isLoading: true, error: null });
    try {
      const task = await api<Task>('/tasks', { body: data });
      set((state) => ({
        tasks: [task, ...state.tasks],
        total: state.total + 1,
        isLoading: false,
      }));
      return task;
    } catch (error: any) {
      set({ error: error.message || 'Failed to create task', isLoading: false });
      throw error;
    }
  },

  updateTask: async (id, updates) => {
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));

    try {
      const task = await api<Task>(`/tasks/${id}`, {
        method: 'PATCH',
        body: updates,
      });
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...task } : t)),
        currentTask: state.currentTask?.id === id ? { ...state.currentTask, ...task } : state.currentTask,
      }));
    } catch (error: any) {
      set({ tasks: previousTasks, error: error.message || 'Failed to update task' });
      throw error;
    }
  },

  deleteTask: async (id) => {
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      total: state.total - 1,
      currentTask: state.currentTask?.id === id ? null : state.currentTask,
    }));

    try {
      await api(`/tasks/${id}`, { method: 'DELETE' });
    } catch (error: any) {
      set({ tasks: previousTasks, total: get().total + 1, error: error.message || 'Failed to delete task' });
      throw error;
    }
  },

  completeTask: async (id) => {
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, completed: true, status: 'COMPLETED' as const } : t
      ),
    }));

    try {
      const result = await api<{ id: string; completed: boolean; completedAt: string; status: TaskStatus }>(
        `/tasks/${id}/complete`,
        { method: 'POST' }
      );
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, completed: result.completed, completedAt: result.completedAt, status: result.status } : t
        ),
      }));
    } catch (error: any) {
      set({ tasks: previousTasks, error: error.message || 'Failed to complete task' });
      throw error;
    }
  },

  uncompleteTask: async (id) => {
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, completed: false, status: 'TODO' as const, completedAt: null } : t
      ),
    }));

    try {
      const result = await api<{ id: string; completed: boolean; completedAt: string | null; status: TaskStatus }>(
        `/tasks/${id}/uncomplete`,
        { method: 'POST' }
      );
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, completed: result.completed, completedAt: result.completedAt, status: result.status } : t
        ),
      }));
    } catch (error: any) {
      set({ tasks: previousTasks, error: error.message || 'Failed to uncomplete task' });
      throw error;
    }
  },

  duplicateTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const task = await api<Task>(`/tasks/${id}/duplicate`, { method: 'POST' });
      set((state) => ({
        tasks: [task, ...state.tasks],
        total: state.total + 1,
        isLoading: false,
      }));
      return task;
    } catch (error: any) {
      set({ error: error.message || 'Failed to duplicate task', isLoading: false });
      throw error;
    }
  },

  reorderTasks: async (orders) => {
    const previousTasks = get().tasks;
    
    set((state) => ({
      tasks: state.tasks.map((t) => {
        const order = orders.find((o) => o.id === t.id);
        return order ? { ...t, position: order.position, folderId: order.folderId || t.folderId } : t;
      }).sort((a, b) => a.position - b.position),
    }));

    try {
      await api('/tasks/reorder', {
        method: 'PATCH',
        body: { orders },
      });
    } catch (error: any) {
      set({ tasks: previousTasks, error: error.message || 'Failed to reorder tasks' });
      throw error;
    }
  },

  setFilters: (filters) => set({ filters }),
  clearError: () => set({ error: null }),
}));
