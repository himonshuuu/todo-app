import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import type { UsersController } from './users.controller';
import { updatePasswordSchema, updateUserSchema } from './users.validator';

export function createUsersRoutes(controller: UsersController, authMiddleware: Middleware): Router {
  const router = new Router({ prefix: '/users' });

  router.get('/me', authMiddleware, controller.getProfile);
  router.get('/me/stats', authMiddleware, controller.getStats);
  router.patch('/me', authMiddleware, validate(updateUserSchema), controller.updateProfile);
  router.patch(
    '/me/password',
    authMiddleware,
    validate(updatePasswordSchema),
    controller.updatePassword,
  );

  router.delete('/me', authMiddleware, controller.deleteAccount);

  router.get('/:username', controller.getPublicProfile);

  return router;
}
