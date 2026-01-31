import type { Prisma } from '@platform/database/client/client';
import type { DatabaseService } from '@platform/database/database.service';

const userSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  avatar: true,
};

export class TeamMembersRepository {
  constructor(private readonly db: DatabaseService) {}

  async findTeamMembers(teamId: string) {
    return this.db.prisma.teamMember.findMany({
      where: { teamId },
      include: {
        user: { select: userSelect },
      },
    });
  }

  async findMember(teamId: string, userId: string) {
    return this.db.prisma.teamMember.findFirst({
      where: { teamId, userId },
    });
  }

  async findMemberById(memberId: string, teamId: string) {
    return this.db.prisma.teamMember.findFirst({
      where: { id: memberId, teamId },
    });
  }

  async addMember(data: {
    teamId: string;
    userId: string;
    role: string;
    permissions?: Record<string, boolean>;
  }) {
    return this.db.prisma.teamMember.create({
      data: {
        teamId: data.teamId,
        userId: data.userId,
        role: data.role,
        permissions: data.permissions || { canEdit: true, canDelete: false, canInvite: false },
      },
    });
  }

  async updateMember(memberId: string, data: Prisma.TeamMemberUncheckedUpdateInput) {
    return this.db.prisma.teamMember.update({
      where: { id: memberId },
      data,
      select: {
        id: true,
        role: true,
        permissions: true,
        userId: true,
        updatedAt: true,
      },
    });
  }

  async deleteMember(memberId: string) {
    return this.db.prisma.teamMember.delete({
      where: { id: memberId },
    });
  }

  async getTeamOwner(teamId: string) {
    return this.db.prisma.team.findUnique({
      where: { id: teamId },
      select: { ownerId: true },
    });
  }
}
