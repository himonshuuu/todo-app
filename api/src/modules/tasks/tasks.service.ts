import { Task } from '@shared/types';

import { CacheKeys, invalidateTaskCache, invalidateTaskListCache, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { TaskPriority, TaskStatus } from '@platform/database/client/client';
import type { LoggerService } from '@platform/logger/logger.service';
import { ForbiddenError, NotFoundError } from '@shared/errors';
import type { RBACService } from '@shared/rbac/rbac.service';
import { generateQueryHash } from '@shared/utils/helpers';
import { TasksRepository } from './tasks.repository';
import type { CreateTaskDTO, ReorderTasksDTO, UpdateTaskDTO } from './tasks.validator';
import { QueueService } from '@platform/queue/queue.service';

interface TaskListResponse {
  tasks: Task[];
  total: number;
  hasMore: boolean;
}

interface UpcomingTask {
  id: string;
  title: string;
  dueDate: Date | null;
  priority: TaskPriority;
  folder: { title: string; color: string } | null;
}

export class TasksService {
  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
    private readonly queueService: QueueService,
  ) {}

  async getTasks(userId: string, query: Record<string, string>) {
    const canCache = !query.search;
    const queryHash = generateQueryHash(query);
    const cacheKey = CacheKeys.taskList(userId, queryHash);

    if (canCache) {
      const cached = await this.cache.get<TaskListResponse>(cacheKey);
      if (cached) {
        return { ...cached, fromCache: true };
      }
    }

    const taskQuery = {
      folderId: query.folderId,
      teamId: query.teamId,
      status: query.status?.toUpperCase() as TaskStatus,
      priority: query.priority?.toUpperCase() as TaskPriority,
      assignedToId: query.assignedToId,
      completed:
        query.completed === 'true' ? true : query.completed === 'false' ? false : undefined,
      search: query.search,
      sortBy: query.sortBy || 'createdAt',
      sortOrder: (query.sortOrder || 'desc') as 'asc' | 'desc',
      limit: Number(query.limit) || 50,
      offset: Number(query.offset) || 0,
    };

    const { tasks, total } = await this.tasksRepository.findUserTasks(userId, taskQuery);

    const response = {
      tasks: tasks as unknown as Task[],
      total,
      hasMore: taskQuery.offset + tasks.length < total,
    };

    if (canCache) {
      await this.cache.set(cacheKey, response, { ttl: TTL.SHORT });
    }

    return { ...response, fromCache: false };
  }

  async getTask(taskId: string, userId: string) {
    const cacheKey = CacheKeys.task(taskId);
    const cached = await this.cache.get<Task>(cacheKey);

    if (cached) {
      if (cached.createdById === userId || cached.assignedToId === userId) {
        return { task: cached, fromCache: true };
      }
      await this.cache.del(cacheKey);
    }

    const task = await this.tasksRepository.findById(taskId, userId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    await this.cache.set(cacheKey, task, { ttl: TTL.MEDIUM });
    return { task, fromCache: false };
  }

  async createTask(userId: string, data: CreateTaskDTO) {
    if (data.folderId) {
      const folder = await this.tasksRepository.validateFolder(data.folderId, userId);
      if (!folder) {
        throw new NotFoundError('Folder');
      }
    }

    if (data.teamId) {
      const hasPermission = await this.rbac.hasPermission(userId, data.teamId, 'task:create');
      if (!hasPermission) {
        throw new ForbiddenError('You do not have permission to create tasks in this team');
      }
    }

    const maxPosition = await this.tasksRepository.getMaxPosition(data.folderId || null, userId);

    const newTask = await this.tasksRepository.create({
      title: data.title,
      description: data.description,
      priority: data.priority?.toUpperCase() as TaskPriority,
      status: data.status?.toUpperCase().replace('-', '_') as TaskStatus,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      startDate: data.startDate ? new Date(data.startDate) : null,
      reminder: data.reminder ? new Date(data.reminder) : null,
      tags: data.tags || [],
      position: maxPosition + 1,
      folderId: data.folderId || null,
      createdById: userId,
      assignedToId: data.assignedToId,
      teamId: data.teamId,
      parentTaskId: data.parentTaskId,
    });

    await invalidateTaskListCache(this.cache, userId);
    if (data.assignedToId && data.assignedToId !== userId) {
      await invalidateTaskListCache(this.cache, data.assignedToId);
    }

    this.logger.debug('Task created', { taskId: newTask.id, userId, folderId: data.folderId });

    if (newTask.dueDate) {
      await this.queueService.scheduleTaskNotification(newTask.id, newTask.dueDate);
    }

    return newTask;
  }

  async updateTask(taskId: string, userId: string, data: UpdateTaskDTO) {
    const existing = await this.tasksRepository.findByIdSimple(taskId, userId);
    if (!existing) {
      throw new NotFoundError('Task');
    }

    if (existing.teamId) {
      const canUpdateAny = await this.rbac.hasPermission(
        userId,
        existing.teamId,
        'task:update_any',
      );
      const isOwner = existing.createdById === userId;
      const canUpdateOwn = await this.rbac.hasPermission(
        userId,
        existing.teamId,
        'task:update_own',
      );

      if (!canUpdateAny && !(isOwner && canUpdateOwn)) {
        throw new ForbiddenError('You do not have permission to update this task');
      }
    }

    if (data.folderId) {
      const folder = await this.tasksRepository.validateFolder(data.folderId, userId);
      if (!folder) {
        throw new NotFoundError('Folder');
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priority !== undefined) updateData.priority = data.priority.toUpperCase();
    if (data.status !== undefined) updateData.status = data.status.toUpperCase().replace('-', '_');
    if (data.completed !== undefined) {
      updateData.completed = data.completed;
      updateData.completedAt = data.completed ? new Date() : null;
    }
    if (data.dueDate !== undefined)
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    if (data.startDate !== undefined)
      updateData.startDate = data.startDate ? new Date(data.startDate) : null;
    if (data.reminder !== undefined)
      updateData.reminder = data.reminder ? new Date(data.reminder) : null;
    if (data.tags !== undefined) updateData.tags = data.tags;
    if (data.position !== undefined) updateData.position = data.position;
    if (data.folderId !== undefined) updateData.folderId = data.folderId || null;
    if (data.assignedToId !== undefined) updateData.assignedToId = data.assignedToId;

    const updatedTask = await this.tasksRepository.update(taskId, updateData);

    await invalidateTaskCache(this.cache, taskId, userId, existing.folderId);
    if (existing.assignedToId && existing.assignedToId !== userId) {
      await invalidateTaskListCache(this.cache, existing.assignedToId);
    }
    if (
      data.assignedToId &&
      data.assignedToId !== userId &&
      data.assignedToId !== existing.assignedToId
    ) {
      await invalidateTaskListCache(this.cache, data.assignedToId);
    }

    this.logger.debug('Task updated', { taskId, userId });

    if (updatedTask.dueDate) {
      await this.queueService.scheduleTaskNotification(updatedTask.id, updatedTask.dueDate);
    } else if (existing.dueDate && !updatedTask.dueDate) {
      await this.queueService.removeTaskNotification(updatedTask.id);
    }

    if (updatedTask.completed && !existing.completed) {
      await this.queueService.removeTaskNotification(updatedTask.id);
    }

    return updatedTask;
  }

  async deleteTask(taskId: string, userId: string) {
    const existing = await this.tasksRepository.findByIdSimple(taskId, userId);
    if (!existing) {
      throw new NotFoundError('Task');
    }

    if (existing.teamId) {
      const canDeleteAny = await this.rbac.hasPermission(
        userId,
        existing.teamId,
        'task:delete_any',
      );
      const isOwner = existing.createdById === userId;
      const canDeleteOwn = await this.rbac.hasPermission(
        userId,
        existing.teamId,
        'task:delete_own',
      );

      if (!canDeleteAny && !(isOwner && canDeleteOwn)) {
        throw new ForbiddenError('You do not have permission to delete this task');
      }
    } else {
      if (existing.createdById !== userId) {
        throw new ForbiddenError('You can only delete your own tasks');
      }
    }

    await this.tasksRepository.delete(taskId);

    await invalidateTaskCache(this.cache, taskId, userId, existing.folderId);
    if (existing.assignedToId && existing.assignedToId !== userId) {
      await invalidateTaskListCache(this.cache, existing.assignedToId);
    }

    this.logger.debug('Task deleted', { taskId, userId });
    await this.queueService.removeTaskNotification(taskId);
    return { success: true, message: 'Task deleted successfully' };
  }

  async completeTask(taskId: string, userId: string) {
    const existing = await this.tasksRepository.findByIdSimple(taskId, userId);
    if (!existing) {
      throw new NotFoundError('Task');
    }

    const updatedTask = await this.tasksRepository.update(taskId, {
      completed: true,
      completedAt: new Date(),
      status: 'COMPLETED',
    });

    await invalidateTaskCache(this.cache, taskId, userId, existing.folderId);
    this.logger.debug('Task completed', { taskId, userId });
    await this.queueService.removeTaskNotification(taskId);
    return updatedTask;
  }

  async uncompleteTask(taskId: string, userId: string) {
    const existing = await this.tasksRepository.findByIdSimple(taskId, userId);
    if (!existing) {
      throw new NotFoundError('Task');
    }

    const updatedTask = await this.tasksRepository.update(taskId, {
      completed: false,
      completedAt: null,
      status: 'TODO',
    });

    await invalidateTaskCache(this.cache, taskId, userId, existing.folderId);
    this.logger.debug('Task uncompleted', { taskId, userId });
    if (updatedTask.dueDate) {
      await this.queueService.scheduleTaskNotification(updatedTask.id, updatedTask.dueDate);
    }
    return updatedTask;
  }

  async duplicateTask(taskId: string, userId: string) {
    const task = await this.tasksRepository.findByIdSimple(taskId, userId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    const maxPosition = await this.tasksRepository.getMaxPosition(task.folderId, userId);

    const newTask = await this.tasksRepository.create({
      title: `${task.title} (copy)`,
      description: task.description,
      priority: task.priority,
      status: 'TODO',
      dueDate: task.dueDate,
      startDate: task.startDate,
      reminder: task.reminder,
      tags: task.tags,
      position: maxPosition + 1,
      folderId: task.folderId || null,
      createdById: userId,
      teamId: task.teamId,
    });

    await invalidateTaskListCache(this.cache, userId);
    this.logger.debug('Task duplicated', { taskId: newTask.id, originalTaskId: taskId, userId });
    return newTask;
  }

  async reorderTasks(userId: string, data: ReorderTasksDTO) {
    const updated = await this.tasksRepository.reorderTasks(userId, data.orders);
    await invalidateTaskListCache(this.cache, userId);
    this.logger.debug('Tasks reordered', { userId, updated });
    return { success: true, updated };
  }

  async getUpcomingTasks(userId: string, days: number = 7) {
    const cacheKey = CacheKeys.taskUpcoming(userId, days);
    const cached = await this.cache.get<{ tasks: UpcomingTask[] }>(cacheKey);
    if (cached) {
      return { tasks: cached.tasks, fromCache: true };
    }

    const tasks = await this.tasksRepository.findUpcoming(userId, days);
    await this.cache.set(cacheKey, { tasks }, { ttl: TTL.SHORT });
    return { tasks, fromCache: false };
  }

  async getOverdueTasks(userId: string) {
    const cacheKey = CacheKeys.taskOverdue(userId);
    const cached = await this.cache.get<{ tasks: UpcomingTask[] }>(cacheKey);
    if (cached) {
      return { tasks: cached.tasks, fromCache: true };
    }

    const tasks = await this.tasksRepository.findOverdue(userId);
    await this.cache.set(cacheKey, { tasks }, { ttl: TTL.SHORT });
    return { tasks, fromCache: false };
  }
}
