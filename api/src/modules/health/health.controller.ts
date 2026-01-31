import type { Context } from 'koa';

import type { CacheService } from '@platform/cache/cache.service';
import type { DatabaseService } from '@platform/database/database.service';

/**
 * Health controller handling health check requests
 */
export class HealthController {
  constructor(
    private readonly database: DatabaseService,
    private readonly cache: CacheService,
  ) {}

  check = async (ctx: Context): Promise<void> => {
    const dbHealth = await this.database.healthCheck();
    const cacheHealth = await this.cache.healthCheck();

    const isHealthy = dbHealth.status === 'up';

    ctx.status = isHealthy ? 200 : 503;
    ctx.body = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services: {
        database: dbHealth,
        cache: cacheHealth,
      },
    };
  };

  readiness = async (ctx: Context): Promise<void> => {
    const dbHealth = await this.database.healthCheck();
    const isReady = dbHealth.status === 'up';

    ctx.status = isReady ? 200 : 503;
    ctx.body = {
      ready: isReady,
      timestamp: new Date().toISOString(),
    };
  };

  liveness = async (ctx: Context): Promise<void> => {
    ctx.status = 200;
    ctx.body = {
      alive: true,
      timestamp: new Date().toISOString(),
    };
  };
}
