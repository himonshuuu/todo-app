import type { DatabaseService } from '@platform/database/database.service';

const userSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
};

/**
 * Activities repository for database operations
 */
export class ActivitiesRepository {
  constructor(private readonly db: DatabaseService) {}

  async findUserActivities(userId: string, limit = 50, offset = 0) {
    return this.db.prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: { select: userSelect },
        task: { select: { id: true, title: true } },
        team: { select: { id: true, name: true } },
      },
    });
  }

  async findTeamActivities(teamId: string, limit = 50, offset = 0) {
    return this.db.prisma.activity.findMany({
      where: { teamId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: { select: userSelect },
        task: { select: { id: true, title: true } },
      },
    });
  }

  async findTaskActivities(taskId: string) {
    return this.db.prisma.activity.findMany({
      where: { taskId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: userSelect },
      },
    });
  }

  async create(data: {
    action: string;
    entityType: string;
    entityId: string;
    changes?: object;
    userId: string;
    taskId?: string;
    teamId?: string;
  }) {
    return this.db.prisma.activity.create({
      data: {
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        changes: data.changes || {},
        userId: data.userId,
        taskId: data.taskId,
        teamId: data.teamId,
      },
    });
  }
}
