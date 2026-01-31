import type { DatabaseService } from '@platform/database/database.service';
import { generateRandomToken } from '@shared/utils/helpers';

const userSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
};

export class InvitationsRepository {
  constructor(private readonly db: DatabaseService) {}

  async findByToken(token: string) {
    return this.db.prisma.teamInvitation.findUnique({
      where: { token },
      include: {
        team: { select: { id: true, name: true, color: true } },
        invitedBy: { select: userSelect },
      },
    });
  }

  async findByEmail(email: string, teamId: string) {
    return this.db.prisma.teamInvitation.findFirst({
      where: { email, teamId, status: 'pending' },
    });
  }

  async findTeamInvitations(teamId: string) {
    return this.db.prisma.teamInvitation.findMany({
      where: { teamId },
      include: { invitedBy: { select: userSelect } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findUserInvitations(email: string) {
    return this.db.prisma.teamInvitation.findMany({
      where: { email, status: 'pending' },
      include: {
        team: { select: { id: true, name: true, color: true } },
        invitedBy: { select: userSelect },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: {
    email: string;
    teamId: string;
    role: string;
    invitedById: string;
    expiresAt: Date;
  }) {
    const token = generateRandomToken(32);

    return this.db.prisma.teamInvitation.create({
      data: {
        email: data.email,
        token,
        role: data.role,
        teamId: data.teamId,
        invitedById: data.invitedById,
        expiresAt: data.expiresAt,
      },
    });
  }

  async updateStatus(invitationId: string, status: string) {
    return this.db.prisma.teamInvitation.update({
      where: { id: invitationId },
      data: { status },
    });
  }

  async delete(invitationId: string) {
    return this.db.prisma.teamInvitation.delete({
      where: { id: invitationId },
    });
  }

  async addTeamMember(data: { teamId: string; userId: string; role: string }) {
    return this.db.prisma.teamMember.create({ data });
  }

  async getNotificationPushTokens(userId: string) {
    const user = await this.db.prisma.user.findUnique({
      where: { id: userId },
      select: { settings: true },
    });
    if (!user) {
      return null;
    }
    const settings = (user.settings as Record<string, unknown>) || {};

    const pushOpted = settings['mobilePushNotificationOpted'] === true;
    const pushToken = settings['mobilePushNotificationToken'] as string | undefined;
    if (pushOpted && pushToken) {
      return pushToken;
    }
    return null;
  }
}
