import type { CacheService } from '@platform/cache/cache.service';
import type { DatabaseService } from '@platform/database/database.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ForbiddenError } from '../errors';
import { type TeamPermissionType } from './permissions';
import { getRolePermissions, roleHasPermission } from './role-permissions';
import { hasHigherOrEqualRole, TeamRole, type TeamRoleType } from './roles';

interface TeamRoleCacheEntry {
  role: TeamRoleType;
  teamId: string;
  userId: string;
  isOwner: boolean;
}

export class RBACService {
  private static instance: RBACService | null = null;
  private readonly CACHE_TTL = 300; // 5 minutes
  private readonly CACHE_PREFIX = 'rbac:';

  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
  ) {}

  static getInstance(db: DatabaseService, cache: CacheService, logger: LoggerService): RBACService {
    if (!RBACService.instance) {
      RBACService.instance = new RBACService(db, cache, logger);
    }
    return RBACService.instance;
  }

  static resetInstance(): void {
    RBACService.instance = null;
  }

  async getUserTeamRole(userId: string, teamId: string): Promise<TeamRoleType | null> {
    const cacheKey = this.getCacheKey(userId, teamId);

    try {
      const cached = await this.cache.get<TeamRoleCacheEntry>(cacheKey);
      if (cached) {
        this.logger.debug('RBAC cache hit', { userId, teamId, role: cached.role });
        return cached.role;
      }
    } catch (error) {
      this.logger.warn('RBAC cache read error', { error });
    }

    const team = await this.db.prisma.team.findUnique({
      where: { id: teamId },
      select: { ownerId: true },
    });

    if (!team) {
      return null;
    }

    if (team.ownerId === userId) {
      await this.cacheRole(userId, teamId, TeamRole.OWNER, true);
      return TeamRole.OWNER;
    }

    const membership = await this.db.prisma.teamMember.findFirst({
      where: { teamId, userId },
      select: { role: true },
    });

    if (!membership) {
      return null;
    }

    const role = membership.role as TeamRoleType;
    await this.cacheRole(userId, teamId, role, false);
    return role;
  }

  async hasPermission(
    userId: string,
    teamId: string,
    permission: TeamPermissionType,
  ): Promise<boolean> {
    const role = await this.getUserTeamRole(userId, teamId);
    if (!role) {
      return false;
    }
    return roleHasPermission(role, permission);
  }

  /**
   * sssert that user has permission, throws ForbiddenError if not
   */
  async assertPermission(
    userId: string,
    teamId: string,
    permission: TeamPermissionType,
  ): Promise<void> {
    const hasAccess = await this.hasPermission(userId, teamId, permission);
    if (!hasAccess) {
      this.logger.warn('Permission denied', { userId, teamId, permission });
      throw new ForbiddenError(`You do not have the '${permission}' permission for this team`);
    }
  }

  /**
   * check if user has at least the specified role in a team
   */
  async hasRole(userId: string, teamId: string, minimumRole: TeamRoleType): Promise<boolean> {
    const userRole = await this.getUserTeamRole(userId, teamId);
    if (!userRole) {
      return false;
    }
    return hasHigherOrEqualRole(userRole, minimumRole);
  }

  /**
   * assert that user has at least the specified role
   */
  async assertRole(userId: string, teamId: string, minimumRole: TeamRoleType): Promise<void> {
    const hasRequiredRole = await this.hasRole(userId, teamId, minimumRole);
    if (!hasRequiredRole) {
      throw new ForbiddenError(`This action requires at least '${minimumRole}' role`);
    }
  }

  /**
   * check if user has any access to team (is member or owner)
   */
  async hasTeamAccess(userId: string, teamId: string): Promise<boolean> {
    const role = await this.getUserTeamRole(userId, teamId);
    return role !== null;
  }

  /**
   * assert that user has team access
   */
  async assertTeamAccess(userId: string, teamId: string): Promise<void> {
    const hasAccess = await this.hasTeamAccess(userId, teamId);
    if (!hasAccess) {
      throw new ForbiddenError('You are not a member of this team');
    }
  }

  /**
   * get all permissions for user in a team
   */
  async getUserPermissions(userId: string, teamId: string): Promise<TeamPermissionType[]> {
    const role = await this.getUserTeamRole(userId, teamId);
    if (!role) {
      return [];
    }
    return getRolePermissions(role);
  }

  /**
   * check if user can modify another team member's role
   * users can only modify roles lower than their own
   */
  async canModifyMemberRole(
    actorId: string,
    targetUserId: string,
    teamId: string,
    newRole: TeamRoleType,
  ): Promise<boolean> {
    if (actorId === targetUserId) {
      return false;
    }

    const actorRole = await this.getUserTeamRole(actorId, teamId);
    if (!actorRole) {
      return false;
    }

    // only owner and admin can modify roles
    if (actorRole !== TeamRole.OWNER && actorRole !== TeamRole.ADMIN) {
      return false;
    }

    // can't promote to owner (ownership transfer is separate)
    if (newRole === TeamRole.OWNER) {
      return actorRole === TeamRole.OWNER;
    }

    // can only assign roles lower than own
    return hasHigherOrEqualRole(actorRole, newRole);
  }

  /**
   * Invalidate cached role for user in team
   */
  async invalidateCache(userId: string, teamId: string): Promise<void> {
    const cacheKey = this.getCacheKey(userId, teamId);
    try {
      await this.cache.del(cacheKey);
      this.logger.debug('RBAC cache invalidated', { userId, teamId });
    } catch (error) {
      this.logger.warn('RBAC cache invalidation error', { error });
    }
  }

  /**
   * Invalidate all cached roles for a team
   */
  async invalidateTeamCache(teamId: string): Promise<void> {
    try {
      await this.cache.delPattern(`${this.CACHE_PREFIX}*:${teamId}`);
      this.logger.debug('RBAC team cache invalidated', { teamId });
    } catch (error) {
      this.logger.warn('RBAC team cache invalidation error', { error });
    }
  }

  private getCacheKey(userId: string, teamId: string): string {
    return `${this.CACHE_PREFIX}${userId}:${teamId}`;
  }

  private async cacheRole(
    userId: string,
    teamId: string,
    role: TeamRoleType,
    isOwner: boolean,
  ): Promise<void> {
    const cacheKey = this.getCacheKey(userId, teamId);
    const entry: TeamRoleCacheEntry = { role, teamId, userId, isOwner };
    try {
      await this.cache.set(cacheKey, entry, { ttl: this.CACHE_TTL });
    } catch (error) {
      this.logger.warn('RBAC cache write error', { error });
    }
  }
}
