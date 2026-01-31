import { CacheKeys, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ForbiddenError } from '@shared/errors';
import type { RBACService } from '@shared/rbac/rbac.service';
import { ActivitiesRepository } from './activities.repository';

/**
 * Activities service handling business logic
 */
export class ActivitiesService {
  constructor(
    private readonly activitiesRepository: ActivitiesRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
  ) {}

  async getUserActivities(userId: string, limit = 50, offset = 0) {
    const cacheKey = `${CacheKeys.activities(userId)}:${limit}:${offset}`;
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { activities: cached, fromCache: true };
    }

    const activities = await this.activitiesRepository.findUserActivities(userId, limit, offset);
    await this.cache.set(cacheKey, activities, { ttl: TTL.SHORT });

    return { activities, fromCache: false };
  }

  async getTeamActivities(teamId: string, userId: string, limit = 50, offset = 0) {
    const hasAccess = await this.rbac.hasTeamAccess(userId, teamId);
    if (!hasAccess) {
      throw new ForbiddenError('You are not a member of this team');
    }

    const cacheKey = `${CacheKeys.teamActivities(teamId)}:${limit}:${offset}`;
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { activities: cached, fromCache: true };
    }

    const activities = await this.activitiesRepository.findTeamActivities(teamId, limit, offset);
    await this.cache.set(cacheKey, activities, { ttl: TTL.SHORT });

    return { activities, fromCache: false };
  }

  async getTaskActivities(taskId: string) {
    const activities = await this.activitiesRepository.findTaskActivities(taskId);
    return { activities };
  }

  async logActivity(data: {
    action: string;
    entityType: string;
    entityId: string;
    changes?: Record<string, unknown>;
    userId: string;
    taskId?: string;
    teamId?: string;
  }) {
    const activity = await this.activitiesRepository.create(data);
    this.logger.debug('Activity logged', { action: data.action, entityType: data.entityType });
    return activity;
  }
}
