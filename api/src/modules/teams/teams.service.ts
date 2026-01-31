import { Team, TeamMember } from '@shared/types';

import { CacheKeys, invalidateTeamCache, invalidateUserTeamsCache, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ForbiddenError, NotFoundError } from '@shared/errors';
import type { RBACService } from '@shared/rbac/rbac.service';
import { TeamsRepository } from './teams.repository';
import type { CreateTeamDTO, UpdateTeamDTO } from './teams.validator';

interface TeamWithMembers extends Team {
  members?: TeamMember[];
}

interface TeamListItem {
  id: string;
  name: string;
  color: string;
  description: string | null;
  avatar: string | null;
  isPublic: boolean;
  ownerId: string;
  createdAt: Date;
  _count: { members: number; tasks: number; folders: number };
  owner: { id: string; name: string | null; username: string; avatar: string | null };
  myRole: string | undefined;
}

interface TeamStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  totalMembers: number;
  totalFolders: number;
  completionRate: number;
}

export class TeamsService {
  constructor(
    private readonly teamsRepository: TeamsRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
  ) {}

  async getUserTeams(userId: string) {
    const cacheKey = CacheKeys.teamList(userId);
    const cached = await this.cache.get<{ teams: TeamListItem[] }>(cacheKey);
    if (cached) {
      return { teams: cached.teams, fromCache: true };
    }

    const teams = await this.teamsRepository.findUserTeams(userId);
    const teamsWithRole = teams.map((team) => ({
      id: team.id,
      name: team.name,
      color: team.color,
      description: team.description,
      avatar: team.avatar,
      isPublic: team.isPublic,
      ownerId: team.ownerId,
      createdAt: team.createdAt,
      _count: team._count,
      owner: team.owner,
      myRole: team.ownerId === userId ? 'owner' : team.members[0]?.role,
    }));

    await this.cache.set(cacheKey, { teams: teamsWithRole }, { ttl: TTL.MEDIUM });
    return { teams: teamsWithRole, fromCache: false };
  }

  async getTeamById(teamId: string, userId: string) {
    const cacheKey = CacheKeys.team(teamId);
    const cached = await this.cache.get<TeamWithMembers>(cacheKey);

    if (cached) {
      const hasAccess =
        cached.ownerId === userId ||
        cached.members?.some((m: TeamMember) => m.userId === userId) ||
        cached.isPublic;
      if (hasAccess) {
        return { team: cached, fromCache: true };
      }
    }

    const team = await this.teamsRepository.findByIdWithMemberCheck(teamId, userId);
    if (!team) {
      throw new NotFoundError('Team');
    }

    await this.cache.set(cacheKey, team, { ttl: TTL.MEDIUM });
    return { team, fromCache: false };
  }

  async createTeam(userId: string, data: CreateTeamDTO) {
    const newTeam = await this.teamsRepository.create({
      ...data,
      ownerId: userId,
    });

    await invalidateUserTeamsCache(this.cache, userId);
    this.logger.debug('Team created', { teamId: newTeam.id, userId });

    return newTeam;
  }

  async updateTeam(teamId: string, userId: string, data: UpdateTeamDTO) {
    const hasPermission = await this.rbac.hasPermission(userId, teamId, 'team:update');
    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to update this team');
    }

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.isPublic !== undefined) updateData.isPublic = data.isPublic;
    if (data.settings !== undefined) updateData.settings = data.settings;

    const updatedTeam = await this.teamsRepository.update(teamId, updateData);

    await invalidateTeamCache(this.cache, teamId);
    await invalidateUserTeamsCache(this.cache, userId);
    this.logger.debug('Team updated', { teamId, userId });

    return updatedTeam;
  }

  async deleteTeam(teamId: string, userId: string) {
    const hasPermission = await this.rbac.hasPermission(userId, teamId, 'team:delete');
    if (!hasPermission) {
      throw new ForbiddenError('Only the team owner can delete this team');
    }

    const team = await this.teamsRepository.findTeamWithMembers(teamId);
    if (!team) {
      throw new NotFoundError('Team');
    }

    await this.teamsRepository.delete(teamId);

    await invalidateTeamCache(this.cache, teamId);
    await invalidateUserTeamsCache(this.cache, userId);
    for (const member of team.members) {
      await invalidateUserTeamsCache(this.cache, member.userId);
    }

    this.logger.debug('Team deleted', { teamId, userId });
    return { success: true, message: 'Team deleted successfully' };
  }

  async getTeamStats(teamId: string, userId: string) {
    const hasAccess = await this.rbac.hasTeamAccess(userId, teamId);
    if (!hasAccess) {
      throw new ForbiddenError('You are not a member of this team');
    }

    const cacheKey = CacheKeys.teamStats(teamId);
    const cached = await this.cache.get<TeamStats>(cacheKey);
    if (cached) {
      return { stats: cached, fromCache: true };
    }

    const stats = await this.teamsRepository.getTeamStats(teamId);
    await this.cache.set(cacheKey, stats, { ttl: TTL.SHORT });

    return { stats, fromCache: false };
  }
}
