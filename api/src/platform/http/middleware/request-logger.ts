import type { Context, Next } from 'koa';

import type { LoggerService } from '@platform/logger/logger.service';

export function createRequestLogger(logger: LoggerService) {
  return async (ctx: Context, next: Next): Promise<void> => {
    const start = Date.now();
    const requestId = crypto.randomUUID().slice(0, 8);

    ctx.state.requestId = requestId;
    ctx.set('X-Request-ID', requestId);

    try {
      await next();
    } finally {
      const duration = Date.now() - start;

      if (ctx.path === '/health' && ctx.status === 200) {
        return;
      }

      logger.logRequest(ctx.method, ctx.path, ctx.status, duration, {
        requestId,
        userAgent: ctx.get('user-agent'),
        userId: ctx.state.user?.id,
        ip: ctx.ip,
      });
    }
  };
}
