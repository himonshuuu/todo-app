import Router from '@koa/router';
import type { Middleware } from 'koa';

import type { NotificationsController } from './notifications.controller';

/**
 * Create notifications routes
 */
export function createNotificationsRoutes(
    controller: NotificationsController,
    authMiddleware: Middleware
): Router {
    const router = new Router({ prefix: '/notifications' });

    router.get('/', authMiddleware, controller.getNotifications);
    router.get('/count', authMiddleware, controller.getUnreadCount);
    router.post('/read-all', authMiddleware, controller.markAllAsRead);
    router.post('/:notificationId/read', authMiddleware, controller.markAsRead);
    router.delete('/:notificationId', authMiddleware, controller.deleteNotification);
    router.delete('/', authMiddleware, controller.deleteAllNotifications);

    return router;
}
