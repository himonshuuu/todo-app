import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import type { TasksController } from './tasks.controller';
import { createTaskSchema, reorderTasksSchema, updateTaskSchema } from './tasks.validator';

/**
 * Create tasks routes
 */
export function createTasksRoutes(controller: TasksController, authMiddleware: Middleware): Router {
  const router = new Router({ prefix: '/tasks' });

  router.get('/', authMiddleware, controller.getTasks);
  router.get('/upcoming', authMiddleware, controller.getUpcomingTasks);
  router.get('/overdue', authMiddleware, controller.getOverdueTasks);

  router.post('/reorder', authMiddleware, validate(reorderTasksSchema), controller.reorderTasks);

  router.get('/:taskId', authMiddleware, controller.getTask);

  router.post('/', authMiddleware, validate(createTaskSchema), controller.createTask);

  router.patch('/:taskId', authMiddleware, validate(updateTaskSchema), controller.updateTask);

  router.delete('/:taskId', authMiddleware, controller.deleteTask);

  router.post('/:taskId/complete', authMiddleware, controller.completeTask);
  router.post('/:taskId/uncomplete', authMiddleware, controller.uncompleteTask);
  router.post('/:taskId/duplicate', authMiddleware, controller.duplicateTask);

  return router;
}
