import type { Prisma, TaskPriority, TaskStatus } from '@platform/database/client/client';
import type { DatabaseService } from '@platform/database/database.service';

const userSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
};

const folderSelect = {
  id: true,
  title: true,
  color: true,
};

interface TaskQuery {
  folderId?: string;
  teamId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedToId?: string;
  completed?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export class TasksRepository {
  constructor(private readonly db: DatabaseService) {}

  async findUserTasks(userId: string, query: TaskQuery) {
    const where: Prisma.TaskWhereInput = {
      OR: [{ createdById: userId }, { assignedToId: userId }],
    };

    if (query.folderId) where.folderId = query.folderId;
    if (query.teamId) where.teamId = query.teamId;
    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;
    if (query.assignedToId) where.assignedToId = query.assignedToId;
    if (query.completed !== undefined) where.completed = query.completed;
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [tasks, total] = await Promise.all([
      this.db.prisma.task.findMany({
        where,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        take: query.limit || 50,
        skip: query.offset || 0,
        include: {
          createdBy: { select: userSelect },
          assignedTo: { select: userSelect },
          folder: { select: folderSelect },
          team: { select: { id: true, name: true } },
          _count: { select: { comments: true, subTasks: true } },
        },
      }),
      this.db.prisma.task.count({ where }),
    ]);

    return { tasks, total };
  }

  async findById(taskId: string, userId: string) {
    return this.db.prisma.task.findFirst({
      where: {
        id: taskId,
        OR: [{ createdById: userId }, { assignedToId: userId }],
      },
      include: {
        createdBy: { select: userSelect },
        assignedTo: { select: userSelect },
        folder: { select: folderSelect },
        team: { select: { id: true, name: true } },
        subTasks: {
          select: { id: true, title: true, completed: true, priority: true },
        },
        comments: {
          include: { user: { select: userSelect } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async findByIdSimple(taskId: string, userId: string) {
    return this.db.prisma.task.findFirst({
      where: {
        id: taskId,
        OR: [{ createdById: userId }, { assignedToId: userId }],
      },
    });
  }

  async findByIdOwnerOnly(taskId: string, userId: string) {
    return this.db.prisma.task.findFirst({
      where: { id: taskId, createdById: userId },
    });
  }

  async findByIdSystem(taskId: string) {
    return this.db.prisma.task.findUnique({
      where: { id: taskId },
      include: {
        createdBy: { select: userSelect },
        assignedTo: { select: userSelect },
      },
    });
  }

  async create(data: Prisma.TaskUncheckedCreateInput) {
    return this.db.prisma.task.create({ data });
  }

  async update(taskId: string, data: Prisma.TaskUncheckedUpdateInput) {
    return this.db.prisma.task.update({
      where: { id: taskId },
      data,
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        status: true,
        completed: true,
        completedAt: true,
        dueDate: true,
        startDate: true,
        tags: true,
        position: true,
        updatedAt: true,
      },
    });
  }

  async delete(taskId: string) {
    return this.db.prisma.task.delete({
      where: { id: taskId },
    });
  }

  async getMaxPosition(folderId: string | null, userId: string) {
    const result = await this.db.prisma.task.aggregate({
      where: folderId ? { folderId } : { createdById: userId, folderId: null },
      _max: { position: true },
    });
    return result._max.position ?? -1;
  }

  async reorderTasks(
    userId: string,
    orders: Array<{ id: string; position: number; folderId?: string }>,
  ) {
    const updates = orders.map((order) =>
      this.db.prisma.task.updateMany({
        where: {
          id: order.id,
          OR: [{ createdById: userId }, { assignedToId: userId }],
        },
        data: {
          position: order.position,
          ...(order.folderId && { folderId: order.folderId }),
        },
      }),
    );

    const results = await this.db.prisma.$transaction(updates);
    return results.reduce((sum, r) => sum + r.count, 0);
  }

  async findUpcoming(userId: string, days: number) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    return this.db.prisma.task.findMany({
      where: {
        OR: [{ createdById: userId }, { assignedToId: userId }],
        completed: false,
        dueDate: {
          gte: new Date(),
          lte: endDate,
        },
      },
      orderBy: { dueDate: 'asc' },
      select: {
        id: true,
        title: true,
        dueDate: true,
        priority: true,
        folder: { select: { title: true, color: true } },
      },
    });
  }

  async findOverdue(userId: string) {
    return this.db.prisma.task.findMany({
      where: {
        OR: [{ createdById: userId }, { assignedToId: userId }],
        completed: false,
        dueDate: {
          lt: new Date(),
        },
      },
      orderBy: { dueDate: 'asc' },
      select: {
        id: true,
        title: true,
        dueDate: true,
        priority: true,
        folder: { select: { title: true, color: true } },
      },
    });
  }

  async validateFolder(folderId: string, userId: string) {
    return this.db.prisma.folder.findFirst({
      where: { id: folderId, userId },
    });
  }
}
