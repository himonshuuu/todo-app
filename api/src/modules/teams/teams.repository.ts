import type { Prisma } from '@platform/database/client/client';
import type { DatabaseService } from '@platform/database/database.service';

const ownerSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
};

export class TeamsRepository {
  constructor(private readonly db: DatabaseService) {}

  async findUserTeams(userId: string) {
    return this.db.prisma.team.findMany({
      where: {
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      include: {
        owner: { select: ownerSelect },
        _count: {
          select: { members: true, tasks: true, folders: true },
        },
        members: {
          where: { userId },
          select: { role: true },
        },
      },
    });
  }

  async findById(teamId: string, includeMembers = false) {
    return this.db.prisma.team.findUnique({
      where: { id: teamId },
      include: {
        owner: { select: ownerSelect },
        members: includeMembers
          ? {
              include: {
                user: { select: ownerSelect },
              },
            }
          : undefined,
        _count: {
          select: { tasks: true, folders: true, members: true },
        },
      },
    });
  }

  async findByIdWithMemberCheck(teamId: string, userId: string) {
    return this.db.prisma.team.findFirst({
      where: {
        id: teamId,
        OR: [{ ownerId: userId }, { members: { some: { userId } } }, { isPublic: true }],
      },
      include: {
        owner: { select: ownerSelect },
        members: {
          include: {
            user: { select: ownerSelect },
          },
        },
        _count: {
          select: { tasks: true, folders: true },
        },
      },
    });
  }

  async create(data: {
    name: string;
    color?: string;
    description?: string;
    avatar?: string;
    isPublic?: boolean;
    ownerId: string;
  }) {
    return this.db.prisma.team.create({
      data: {
        name: data.name,
        color: data.color || '#8b5cf6',
        description: data.description,
        avatar: data.avatar,
        isPublic: data.isPublic || false,
        ownerId: data.ownerId,
      },
      select: {
        id: true,
        name: true,
        color: true,
        description: true,
        avatar: true,
        isPublic: true,
        ownerId: true,
        createdAt: true,
      },
    });
  }

  async update(teamId: string, data: Prisma.TeamUncheckedUpdateInput) {
    return this.db.prisma.team.update({
      where: { id: teamId },
      data,
      select: {
        id: true,
        name: true,
        color: true,
        description: true,
        avatar: true,
        isPublic: true,
        settings: true,
        updatedAt: true,
      },
    });
  }

  async delete(teamId: string) {
    return this.db.prisma.team.delete({
      where: { id: teamId },
    });
  }

  async findByIdWithOwner(teamId: string) {
    return this.db.prisma.team.findUnique({
      where: { id: teamId },
      select: { ownerId: true },
    });
  }

  async findTeamWithMembers(teamId: string) {
    return this.db.prisma.team.findFirst({
      where: { id: teamId },
      include: {
        members: { select: { userId: true } },
      },
    });
  }

  async getTeamStats(teamId: string) {
    const [totalTasks, completedTasks, inProgressTasks, overdueTasks, totalMembers, totalFolders] =
      await Promise.all([
        this.db.prisma.task.count({ where: { teamId } }),
        this.db.prisma.task.count({ where: { teamId, completed: true } }),
        this.db.prisma.task.count({ where: { teamId, status: 'IN_PROGRESS' } }),
        this.db.prisma.task.count({
          where: { teamId, completed: false, dueDate: { lt: new Date() } },
        }),
        this.db.prisma.teamMember.count({ where: { teamId } }),
        this.db.prisma.folder.count({ where: { teamId } }),
      ]);

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      totalMembers: totalMembers + 1,
      totalFolders,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 10000) / 100 : 0,
    };
  }
}
