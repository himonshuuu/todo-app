import { invalidateTeamCache, invalidateUserTeamsCache } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '@shared/errors';
import type { RBACService } from '@shared/rbac/rbac.service';
import { InvitationsRepository } from './invitations.repository';
import type { CreateInvitationDTO } from './invitations.validator';

/**
 * Invitations service handling business logic
 */
export class InvitationsService {
  constructor(
    private readonly invitationsRepository: InvitationsRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
  ) {}

  async getTeamInvitations(teamId: string, userId: string) {
    const hasPermission = await this.rbac.hasPermission(userId, teamId, 'member:invite');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to view invitations');
    }

    const invitations = await this.invitationsRepository.findTeamInvitations(teamId);
    return { invitations };
  }

  async getMyInvitations(email: string) {
    const invitations = await this.invitationsRepository.findUserInvitations(email);
    return { invitations };
  }

  async createInvitation(userId: string, data: CreateInvitationDTO) {
    const hasPermission = await this.rbac.hasPermission(userId, data.teamId, 'member:invite');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to invite members');
    }

    const existing = await this.invitationsRepository.findByEmail(data.email, data.teamId);
    if (existing) {
      throw new ConflictError('An invitation for this email already exists');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await this.invitationsRepository.create({
      email: data.email,
      teamId: data.teamId,
      role: data.role || 'member',
      invitedById: userId,
      expiresAt,
    });

    this.logger.debug('Invitation created', {
      invitationId: invitation.id,
      teamId: data.teamId,
      email: data.email,
    });

    return invitation;
  }

  async acceptInvitation(token: string, userId: string, userEmail: string) {
    const invitation = await this.invitationsRepository.findByToken(token);
    if (!invitation) {
      throw new NotFoundError('Invitation');
    }

    if (invitation.status !== 'pending') {
      throw new ValidationError('This invitation has already been used', {});
    }

    if (new Date() > invitation.expiresAt) {
      throw new ValidationError('This invitation has expired', {});
    }

    const invitationEmail = invitation.email?.toLowerCase();
    if (!invitationEmail || invitationEmail !== userEmail.toLowerCase()) {
      throw new ForbiddenError('This invitation was sent to a different email address');
    }

    await this.invitationsRepository.addTeamMember({
      teamId: invitation.teamId,
      userId,
      role: invitation.role,
    });

    await this.invitationsRepository.updateStatus(invitation.id, 'accepted');

    await invalidateTeamCache(this.cache, invitation.teamId);
    await invalidateUserTeamsCache(this.cache, userId);
    await this.rbac.invalidateCache(userId, invitation.teamId);

    this.logger.debug('Invitation accepted', { invitationId: invitation.id, userId });

    return { success: true, message: 'Invitation accepted', teamId: invitation.teamId };
  }

  async declineInvitation(token: string, userEmail: string) {
    const invitation = await this.invitationsRepository.findByToken(token);
    if (!invitation) {
      throw new NotFoundError('Invitation');
    }

    const invitationEmail = invitation.email?.toLowerCase();
    if (!invitationEmail || invitationEmail !== userEmail.toLowerCase()) {
      throw new ForbiddenError('This invitation was sent to a different email address');
    }

    await this.invitationsRepository.updateStatus(invitation.id, 'declined');

    this.logger.debug('Invitation declined', { invitationId: invitation.id });
    return { success: true, message: 'Invitation declined' };
  }

  async cancelInvitation(invitationId: string, teamId: string, userId: string) {
    const hasPermission = await this.rbac.hasPermission(userId, teamId, 'member:invite');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to cancel invitations');
    }

    await this.invitationsRepository.delete(invitationId);

    this.logger.debug('Invitation cancelled', { invitationId });
    return { success: true, message: 'Invitation cancelled' };
  }

  async getNotificationPushTokens(userId: string) {
    return this.invitationsRepository.getNotificationPushTokens(userId);
  }
}
