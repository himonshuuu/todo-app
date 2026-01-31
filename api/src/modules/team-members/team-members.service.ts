import { TeamMember } from '@shared/types';

import { CacheKeys, invalidateTeamCache, invalidateUserTeamsCache, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ConflictError, ForbiddenError, NotFoundError } from '@shared/errors';
import type { TeamRoleType } from '@shared/rbac';
import type { RBACService } from '@shared/rbac/rbac.service';
import { TeamMembersRepository } from './team-members.repository';
import type { AddMemberDTO, UpdateMemberDTO } from './team-members.validator';

export class TeamMembersService {
  constructor(
    private readonly teamMembersRepository: TeamMembersRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
  ) {}

  async getMembers(teamId: string, userId: string) {
    const hasAccess = await this.rbac.hasTeamAccess(userId, teamId);
    if (!hasAccess) {
      throw new ForbiddenError('You are not a member of this team');
    }

    const cacheKey = CacheKeys.teamMembers(teamId);
    const cached = await this.cache.get<{ members: TeamMember[] }>(cacheKey);
    if (cached) {
      return { members: cached.members, fromCache: true };
    }

    const members = await this.teamMembersRepository.findTeamMembers(teamId);
    await this.cache.set(cacheKey, { members }, { ttl: TTL.MEDIUM });

    return { members, fromCache: false };
  }

  async addMember(teamId: string, actorId: string, data: AddMemberDTO) {
    const hasPermission = await this.rbac.hasPermission(actorId, teamId, 'member:invite');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to add members');
    }

    const existingMember = await this.teamMembersRepository.findMember(teamId, data.userId);
    if (existingMember) {
      throw new ConflictError('User is already a member of this team');
    }

    const canModify = await this.rbac.canModifyMemberRole(
      actorId,
      data.userId,
      teamId,
      data.role as TeamRoleType,
    );
    if (!canModify) {
      throw new ForbiddenError('You cannot assign this role');
    }

    const member = await this.teamMembersRepository.addMember({
      teamId,
      userId: data.userId,
      role: data.role || 'member',
      permissions: data.permissions,
    });

    await invalidateTeamCache(this.cache, teamId);
    await invalidateUserTeamsCache(this.cache, data.userId);
    await this.rbac.invalidateCache(data.userId, teamId);

    this.logger.debug('Team member added', { teamId, userId: data.userId, addedBy: actorId });
    return member;
  }

  async updateMember(teamId: string, memberId: string, actorId: string, data: UpdateMemberDTO) {
    const hasPermission = await this.rbac.hasPermission(actorId, teamId, 'member:update_role');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to update members');
    }

    const member = await this.teamMembersRepository.findMemberById(memberId, teamId);
    if (!member) {
      throw new NotFoundError('Team member');
    }

    if (data.role) {
      const canModify = await this.rbac.canModifyMemberRole(
        actorId,
        member.userId,
        teamId,
        data.role as TeamRoleType,
      );
      if (!canModify) {
        throw new ForbiddenError('You cannot assign this role');
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.role !== undefined) updateData.role = data.role;
    if (data.permissions !== undefined) updateData.permissions = data.permissions;

    const updatedMember = await this.teamMembersRepository.updateMember(memberId, updateData);

    await invalidateTeamCache(this.cache, teamId);
    await this.rbac.invalidateCache(member.userId, teamId);

    this.logger.debug('Team member updated', { teamId, memberId, updatedBy: actorId });
    return updatedMember;
  }

  async removeMember(teamId: string, memberId: string, actorId: string) {
    const hasPermission = await this.rbac.hasPermission(actorId, teamId, 'member:remove');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to remove members');
    }

    const member = await this.teamMembersRepository.findMemberById(memberId, teamId);
    if (!member) {
      throw new NotFoundError('Team member');
    }

    const actorRole = await this.rbac.getUserTeamRole(actorId, teamId);
    if (actorRole !== 'owner') {
      const memberRole = member.role as TeamRoleType;
      const canRemove = await this.rbac.canModifyMemberRole(
        actorId,
        member.userId,
        teamId,
        memberRole,
      );
      if (!canRemove) {
        throw new ForbiddenError('You cannot remove this member');
      }
    }

    await this.teamMembersRepository.deleteMember(memberId);

    await invalidateTeamCache(this.cache, teamId);
    await invalidateUserTeamsCache(this.cache, member.userId);
    await this.rbac.invalidateCache(member.userId, teamId);

    this.logger.debug('Team member removed', { teamId, memberId, removedBy: actorId });
    return { success: true, message: 'Member removed successfully' };
  }

  async leaveTeam(teamId: string, userId: string) {
    const team = await this.teamMembersRepository.getTeamOwner(teamId);
    if (!team) {
      throw new NotFoundError('Team');
    }

    if (team.ownerId === userId) {
      throw new ForbiddenError(
        'Cannot leave a team you own. Transfer ownership or delete the team.',
      );
    }

    const member = await this.teamMembersRepository.findMember(teamId, userId);
    if (!member) {
      throw new NotFoundError('Team membership');
    }

    await this.teamMembersRepository.deleteMember(member.id);

    await invalidateTeamCache(this.cache, teamId);
    await invalidateUserTeamsCache(this.cache, userId);
    await this.rbac.invalidateCache(userId, teamId);

    this.logger.debug('User left team', { teamId, userId });
    return { success: true, message: 'Successfully left the team' };
  }
}
