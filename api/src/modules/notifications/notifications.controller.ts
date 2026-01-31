import type { Context } from 'koa';

import type { NotificationsService } from './notifications.service';

/**
 * Notifications controller handling HTTP requests
 */
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    getNotifications = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const unreadOnly = ctx.query.unreadOnly === 'true';
        const limit = Number(ctx.query.limit) || 50;
        const offset = Number(ctx.query.offset) || 0;
        const { notifications, fromCache } = await this.notificationsService.getNotifications(
            userId,
            unreadOnly,
            limit,
            offset
        );
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { notifications };
    };

    getUnreadCount = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { count, fromCache } = await this.notificationsService.getUnreadCount(userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { count };
    };

    markAsRead = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { notificationId } = ctx.params;
        const notification = await this.notificationsService.markAsRead(notificationId, userId);
        ctx.body = notification;
    };

    markAllAsRead = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const result = await this.notificationsService.markAllAsRead(userId);
        ctx.body = result;
    };

    deleteNotification = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { notificationId } = ctx.params;
        const result = await this.notificationsService.deleteNotification(notificationId, userId);
        ctx.body = result;
    };

    deleteAllNotifications = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const result = await this.notificationsService.deleteAllNotifications(userId);
        ctx.body = result;
    };
}
