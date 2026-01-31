import type { DatabaseService } from '@platform/database/database.service';

/**
 * Notifications repository for database operations
 */
export class NotificationsRepository {
  constructor(private readonly db: DatabaseService) { }

  async findUserNotifications(userId: string, unreadOnly = false, limit = 50, offset = 0) {
    const where = unreadOnly ? { userId, read: false } : { userId };

    return this.db.prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async countUnread(userId: string) {
    return this.db.prisma.notification.count({
      where: { userId, read: false },
    });
  }

  async findById(notificationId: string, userId: string) {
    return this.db.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });
  }

  async create(data: {
    type: string;
    title: string;
    message: string;
    link?: string;
    userId: string;
    data?: Record<string, unknown>;
  }) {
    return this.db.prisma.notification.create({ data });
  }

  async markAsRead(notificationId: string) {
    return this.db.prisma.notification.update({
      where: { id: notificationId },
      data: { read: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return this.db.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true, readAt: new Date() },
    });
  }

  async delete(notificationId: string) {
    return this.db.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async deleteAll(userId: string) {
    return this.db.prisma.notification.deleteMany({
      where: { userId },
    });
  }
}
