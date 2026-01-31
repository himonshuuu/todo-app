import jwt from 'jsonwebtoken';
import type { Context, Next } from 'koa';

import { AuthenticationError } from '@shared/errors';
import type { CacheService } from '@platform/cache/cache.service';
import { CacheKeys, TTL } from '@platform/cache/cache.service';
import type { ConfigService } from '@platform/config/config.service';
import type { DatabaseService } from '@platform/database/database.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { User } from '@shared/types';

interface JwtPayload {
  id: string;
  email: string;
  iat: number;
  exp: number;
}

export function createAuthMiddleware(
  db: DatabaseService,
  cache: CacheService,
  config: ConfigService,
  logger: LoggerService,
) {
  return async (ctx: Context, next: Next): Promise<void> => {
    const authHeader = ctx.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Authentication token required');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new AuthenticationError('Authentication token required');
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;

      let user = null;
      const cacheKey = CacheKeys.user(decoded.id);

      if (cache.isReady()) {
        user = await cache.get<User>(cacheKey);
        if (user) {
          ctx.set('X-Auth-Cache', 'HIT');
        }
      }

      if (!user) {
        user = await db.prisma.user.findUnique({
          where: { id: decoded.id },
        });

        if (user && cache.isReady()) {
          await cache.set(cacheKey, user, { ttl: TTL.MEDIUM });
        }
        ctx.set('X-Auth-Cache', 'MISS');
      }

      if (!user) {
        logger.warn('Token valid but user not found', { userId: decoded.id });
        throw new AuthenticationError('User not found');
      }

      ctx.state.user = user;
      await next();
    } catch (error: unknown) {
      if (error instanceof AuthenticationError) {
        throw error;
      }
      if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Invalid or expired token');
      }
      throw error;
    }
  };
}

export function createOptionalAuthMiddleware(
  db: DatabaseService,
  cache: CacheService,
  config: ConfigService,
  logger: LoggerService,
) {
  const authMiddleware = createAuthMiddleware(db, cache, config, logger);

  return async (ctx: Context, next: Next): Promise<void> => {
    const authHeader = ctx.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      await next();
      return;
    }

    try {
      await authMiddleware(ctx, next);
    } catch (error) {
      if (error instanceof AuthenticationError) {
        await next();
        return;
      }
      throw error;
    }
  };
}
