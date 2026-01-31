import type { DatabaseService } from '@platform/database/database.service';

const userSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
};

/**
 * Comments repository for database operations
 */
export class CommentsRepository {
  constructor(private readonly db: DatabaseService) {}

  async findByTask(taskId: string) {
    return this.db.prisma.comment.findMany({
      where: { taskId },
      include: { user: { select: userSelect } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findById(commentId: string) {
    return this.db.prisma.comment.findUnique({
      where: { id: commentId },
      include: { user: { select: userSelect } },
    });
  }

  async create(data: { content: string; taskId: string; userId: string }) {
    return this.db.prisma.comment.create({
      data,
      include: { user: { select: userSelect } },
    });
  }

  async update(commentId: string, content: string) {
    return this.db.prisma.comment.update({
      where: { id: commentId },
      data: { content },
      include: { user: { select: userSelect } },
    });
  }

  async delete(commentId: string) {
    return this.db.prisma.comment.delete({
      where: { id: commentId },
    });
  }

  async getTaskWithTeam(taskId: string) {
    return this.db.prisma.task.findUnique({
      where: { id: taskId },
      select: { id: true, teamId: true, createdById: true },
    });
  }
}
