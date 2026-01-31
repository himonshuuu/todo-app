import { CacheKeys, invalidateNotificationCache, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { NotFoundError } from '@shared/errors';
import { NotificationsRepository } from './notifications.repository';

/**
 * Notifications service handling business logic
 */
export class NotificationsService {
  constructor(
    private readonly notificationsRepository: NotificationsRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
  ) {}

  async getNotifications(userId: string, unreadOnly = false, limit = 50, offset = 0) {
    const cacheKey = `${CacheKeys.notifications(userId)}:${unreadOnly}:${limit}:${offset}`;
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { notifications: cached, fromCache: true };
    }

    const notifications = await this.notificationsRepository.findUserNotifications(
      userId,
      unreadOnly,
      limit,
      offset,
    );
    await this.cache.set(cacheKey, notifications, { ttl: TTL.SHORT });

    return { notifications, fromCache: false };
  }

  async getUnreadCount(userId: string) {
    const cacheKey = CacheKeys.notificationCount(userId);
    const cached = await this.cache.get<number>(cacheKey);
    if (cached !== null) {
      return { count: cached, fromCache: true };
    }

    const count = await this.notificationsRepository.countUnread(userId);
    await this.cache.set(cacheKey, count, { ttl: TTL.SHORT });

    return { count, fromCache: false };
  }

  async markAsRead(notificationId: string, userId: string) {
    const notification = await this.notificationsRepository.findById(notificationId, userId);
    if (!notification) {
      throw new NotFoundError('Notification');
    }

    const updated = await this.notificationsRepository.markAsRead(notificationId);
    await invalidateNotificationCache(this.cache, userId);

    this.logger.debug('Notification marked as read', { notificationId, userId });
    return updated;
  }

  async markAllAsRead(userId: string) {
    const result = await this.notificationsRepository.markAllAsRead(userId);
    await invalidateNotificationCache(this.cache, userId);

    this.logger.debug('All notifications marked as read', { userId, count: result.count });
    return { success: true, updated: result.count };
  }

  async deleteNotification(notificationId: string, userId: string) {
    const notification = await this.notificationsRepository.findById(notificationId, userId);
    if (!notification) {
      throw new NotFoundError('Notification');
    }

    await this.notificationsRepository.delete(notificationId);
    await invalidateNotificationCache(this.cache, userId);

    this.logger.debug('Notification deleted', { notificationId, userId });
    return { success: true, message: 'Notification deleted' };
  }

  async deleteAllNotifications(userId: string) {
    const result = await this.notificationsRepository.deleteAll(userId);
    await invalidateNotificationCache(this.cache, userId);

    this.logger.debug('All notifications deleted', { userId, count: result.count });
    return { success: true, deleted: result.count };
  }

  async createNotification(data: {
    type: string;
    title: string;
    message: string;
    data?: Record<string, unknown>;
    userId: string;
  }) {
    const notification = await this.notificationsRepository.create(data);
    await invalidateNotificationCache(this.cache, data.userId);

    this.logger.debug('Notification created', { type: data.type, userId: data.userId });
    return notification;
  }
}
