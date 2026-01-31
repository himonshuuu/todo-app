import type { DatabaseService } from '@platform/database/database.service';

/**
 * Users repository for database operations
 */
export class UsersRepository {
  constructor(private readonly db: DatabaseService) {}

  async findById(userId: string) {
    return this.db.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        timezone: true,
        settings: true,
        createdAt: true,
        lastActiveAt: true,
      },
    });
  }

  async findByIdWithPassword(userId: string) {
    return this.db.prisma.user.findUnique({
      where: { id: userId },
    });
  }

  async findByUsername(username: string) {
    return this.db.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
      },
    });
  }

  async update(userId: string, data: Record<string, unknown>) {
    return this.db.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        timezone: true,
        settings: true,
        updatedAt: true,
      },
    });
  }

  async updatePassword(userId: string, passwordHash: string) {
    return this.db.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async delete(userId: string) {
    return this.db.prisma.user.delete({
      where: { id: userId },
    });
  }

  async getStats(userId: string) {
    const [totalTasks, completedTasks, totalFolders, totalTeams] = await Promise.all([
      this.db.prisma.task.count({ where: { createdById: userId } }),
      this.db.prisma.task.count({ where: { createdById: userId, completed: true } }),
      this.db.prisma.folder.count({ where: { userId } }),
      this.db.prisma.team.count({
        where: {
          OR: [{ ownerId: userId }, { members: { some: { userId } } }],
        },
      }),
    ]);

    return {
      totalTasks,
      completedTasks,
      totalFolders,
      totalTeams,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };
  }
}
