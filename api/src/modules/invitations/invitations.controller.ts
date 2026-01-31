import type { Context } from 'koa';

import type { InvitationsService } from './invitations.service';
import type { CreateInvitationDTO } from './invitations.validator';
import type { NotificationsService } from '@modules/notifications';
import { PushService } from '@platform/push/push.service';

export class InvitationsController {
  constructor(
    private readonly invitationsService: InvitationsService,
    private readonly notificationService: NotificationsService,
    private readonly pushNotificationService: PushService,
  ) {}

  getTeamInvitations = async (ctx: Context): Promise<void> => {
    const userId = ctx.state.user.id;
    const { teamId } = ctx.params;
    const { invitations } = await this.invitationsService.getTeamInvitations(teamId, userId);
    ctx.body = { invitations };
  };

  getMyInvitations = async (ctx: Context): Promise<void> => {
    const email = ctx.state.user.email;
    const { invitations } = await this.invitationsService.getMyInvitations(email);
    ctx.body = { invitations };
  };

  createInvitation = async (ctx: Context): Promise<void> => {
    const userId = ctx.state.user.id;
    const invitation = await this.invitationsService.createInvitation(
      userId,
      ctx.request.body as CreateInvitationDTO,
    );

    try {
      await this.notificationService.createNotification({
        type: 'invitation',
        userId,
        title: 'You have been invited to join a team',
        message: 'You have been invited to join a team',
        data: {
          invitationId: invitation.id,
          teamId: invitation.teamId,
        },
      });
      const pushToken = await this.invitationsService.getNotificationPushTokens(userId);
      if (pushToken) {
        this.pushNotificationService.sendPushNotifications(
          [pushToken],
          'Team Invitation',
          'You have been invited to join a team',
        );
      }
    } catch {
      // nothing
    }

    ctx.status = 201;
    ctx.body = invitation;
  };

  acceptInvitation = async (ctx: Context): Promise<void> => {
    const { token } = ctx.params;
    const userId = ctx.state.user.id;
    const userEmail = ctx.state.user.email;
    const result = await this.invitationsService.acceptInvitation(token, userId, userEmail);
    ctx.body = result;
  };

  declineInvitation = async (ctx: Context): Promise<void> => {
    const { token } = ctx.params;
    const userEmail = ctx.state.user.email;
    const result = await this.invitationsService.declineInvitation(token, userEmail);
    ctx.body = result;
  };

  cancelInvitation = async (ctx: Context): Promise<void> => {
    const userId = ctx.state.user.id;
    const { teamId, invitationId } = ctx.params;
    const result = await this.invitationsService.cancelInvitation(invitationId, teamId, userId);
    ctx.body = result;
  };
}
