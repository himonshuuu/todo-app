import Router from '@koa/router';
import type { Middleware } from 'koa';

import type { ActivitiesController } from './activities.controller';

/**
 * Create activities routes
 */
export function createActivitiesRoutes(
    controller: ActivitiesController,
    authMiddleware: Middleware
): Router {
    const router = new Router({ prefix: '' });

    router.get('/activities', authMiddleware, controller.getUserActivities);
    router.get('/teams/:teamId/activities', authMiddleware, controller.getTeamActivities);
    router.get('/tasks/:taskId/activities', authMiddleware, controller.getTaskActivities);

    return router;
}
