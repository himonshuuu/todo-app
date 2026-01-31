import type { DatabaseService } from '@platform/database/database.service';

/**
 * Folders repository for database operations
 */
export class FoldersRepository {
  constructor(private readonly db: DatabaseService) {}

  async findUserFolders(userId: string, teamId?: string) {
    const where = teamId ? { teamId } : { userId, teamId: null };

    return this.db.prisma.folder.findMany({
      where,
      orderBy: { position: 'asc' },
      include: {
        _count: { select: { tasks: true } },
      },
    });
  }

  async findById(folderId: string, userId: string) {
    return this.db.prisma.folder.findFirst({
      where: { id: folderId, userId },
      include: {
        _count: { select: { tasks: true } },
      },
    });
  }

  async findByIdWithTasks(folderId: string, userId: string) {
    return this.db.prisma.folder.findFirst({
      where: { id: folderId, userId },
      include: {
        tasks: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            title: true,
            priority: true,
            status: true,
            completed: true,
            dueDate: true,
            position: true,
          },
        },
        _count: { select: { tasks: true } },
      },
    });
  }

  async create(data: {
    title: string;
    color?: string;
    icon?: string;
    description?: string;
    position: number;
    userId: string;
    teamId?: string;
  }) {
    return this.db.prisma.folder.create({
      data: {
        title: data.title,
        color: data.color || '#6366f1',
        icon: data.icon,
        description: data.description,
        position: data.position,
        userId: data.userId,
        teamId: data.teamId,
      },
    });
  }

  async update(folderId: string, data: Record<string, unknown>) {
    return this.db.prisma.folder.update({
      where: { id: folderId },
      data,
    });
  }

  async delete(folderId: string) {
    return this.db.prisma.folder.delete({
      where: { id: folderId },
    });
  }

  async getMaxPosition(userId: string, teamId?: string) {
    const where = teamId ? { teamId } : { userId, teamId: null };
    const result = await this.db.prisma.folder.aggregate({
      where,
      _max: { position: true },
    });
    return result._max.position ?? -1;
  }

  async reorderFolders(userId: string, orders: Array<{ id: string; position: number }>) {
    const updates = orders.map((order) =>
      this.db.prisma.folder.updateMany({
        where: { id: order.id, userId },
        data: { position: order.position },
      }),
    );

    const results = await this.db.prisma.$transaction(updates);
    return results.reduce((sum, r) => sum + r.count, 0);
  }
}
