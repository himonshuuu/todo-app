import type { Context, Next } from 'koa';
import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import { AppError } from '@shared/errors';
import type { LoggerService } from '../../logger/logger.service';

export function createErrorHandler(logger: LoggerService) {
  return async (ctx: Context, next: Next): Promise<void> => {
    try {
      await next();
    } catch (err: unknown) {
      if (err instanceof AppError) {
        ctx.status = err.statusCode;
        ctx.body = err.toJSON();

        if (err.statusCode >= 500) {
          logger.error('Server error', err, {
            method: ctx.method,
            url: ctx.url,
            statusCode: err.statusCode,
          });
        } else {
          logger.debug('Client error', {
            method: ctx.method,
            url: ctx.url,
            statusCode: err.statusCode,
            message: err.message,
          });
        }
        return;
      }

      if (!(err instanceof Error)) {
        logger.error('Non-error thrown', { err });

        ctx.status = 500;
        ctx.body = {
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Unknown error occurred',
          },
        };
        return;
      }

      if (err instanceof ZodError) {
        ctx.status = 400;
        ctx.body = {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
            fields: err.issues.reduce((acc: Record<string, string[]>, issue) => {
              const path = issue.path.join('.');
              (acc[path] ??= []).push(issue.message);
              return acc;
            }, {}),
          },
        };
        return;
      }

      if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
        ctx.status = 401;
        ctx.body = {
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Invalid or expired token',
          },
        };
        return;
      }

      logger.error('Unhandled error', err, {
        method: ctx.method,
        url: ctx.url,
        stack: err.stack,
      });

      ctx.status = (err as AppError).statusCode ?? 500;
      ctx.body = {
        error: {
          code: 'INTERNAL_ERROR',
          message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
        },
      };
    }
  };
}
