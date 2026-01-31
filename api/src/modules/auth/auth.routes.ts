import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import type { AuthController } from './auth.controller';
import { loginSchema, registerSchema } from './auth.validator';

/**
 * Create auth routes
 */
export function createAuthRoutes(controller: AuthController, authMiddleware: Middleware): Router {
  const router = new Router({ prefix: '/auth' });

  router.post('/login', validate(loginSchema), controller.login);
  router.post('/register', validate(registerSchema), controller.register);
  router.post('/logout', authMiddleware, controller.logout);
  router.get('/me', authMiddleware, controller.me);

  return router;
}
