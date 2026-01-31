import { User } from '@shared/types';
import type { CacheService } from './cache.service';
import { CacheKeys } from './cache.service';

/**
 * Helper functions for cache invalidation patterns
 */

export async function invalidateUserCache(cache: CacheService, userId: string): Promise<void> {
    await cache.delPattern(`user:${userId}*`);
}

export async function invalidateTaskCache(
    cache: CacheService,
    taskId: string,
    userId: string,
    folderId?: string | null
): Promise<void> {
    await Promise.all([
        cache.del(CacheKeys.task(taskId)),
        cache.delPattern(CacheKeys.taskList(userId, '*')),
        cache.del(CacheKeys.taskUpcoming(userId, 7)),
        cache.del(CacheKeys.taskOverdue(userId)),
        folderId ? cache.del(CacheKeys.folder(folderId)) : Promise.resolve(),
    ]);
}

export async function invalidateTaskListCache(cache: CacheService, userId: string): Promise<void> {
    await Promise.all([
        cache.delPattern(CacheKeys.taskList(userId, '*')),
        cache.del(CacheKeys.taskUpcoming(userId, 7)),
        cache.del(CacheKeys.taskOverdue(userId)),
    ]);
}

export async function invalidateFolderCache(
    cache: CacheService,
    folderId: string,
    userId: string
): Promise<void> {
    await Promise.all([
        cache.del(CacheKeys.folder(folderId)),
        cache.del(CacheKeys.folderList(userId)),
    ]);
}

export async function invalidateAllFoldersCache(cache: CacheService, userId: string): Promise<void> {
    await cache.delPattern(`folders:${userId}*`);
}

export async function invalidateTeamCache(cache: CacheService, teamId: string): Promise<void> {
    await Promise.all([
        cache.del(CacheKeys.team(teamId)),
        cache.del(CacheKeys.teamMembers(teamId)),
        cache.del(CacheKeys.teamStats(teamId)),
        cache.delPattern(`team:${teamId}:*`),
        cache.delPattern(`rbac:*:${teamId}`),
    ]);
}

export async function invalidateUserTeamsCache(cache: CacheService, userId: string): Promise<void> {
    await cache.del(CacheKeys.teamList(userId));
}

export async function invalidateSessionCache(cache: CacheService, sessionId: string): Promise<void> {
    await cache.del(CacheKeys.session(sessionId));
}

export async function invalidateActivityCache(cache: CacheService, userId: string): Promise<void> {
    await cache.del(CacheKeys.activities(userId));
}

export async function invalidateNotificationCache(cache: CacheService, userId: string): Promise<void> {
    await Promise.all([
        cache.del(CacheKeys.notifications(userId)),
        cache.del(CacheKeys.notificationCount(userId)),
    ]);
}

export async function warmupUserCache(
    cache: CacheService,
    userId: string,
    userData: User
): Promise<void> {
    await cache.set(CacheKeys.user(userId), userData, { ttl: 300 });
}

export async function batchInvalidate(
    cache: CacheService,
    patterns: string[]
): Promise<void> {
    await Promise.all(patterns.map((pattern) => cache.delPattern(pattern)));
}
