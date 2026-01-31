import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import type { CommentsController } from './comments.controller';
import { createCommentSchema, updateCommentSchema } from './comments.validator';

/**
 * Create comments routes
 */
export function createCommentsRoutes(
  controller: CommentsController,
  authMiddleware: Middleware,
): Router {
  const router = new Router({ prefix: '' });

  router.get('/tasks/:taskId/comments', authMiddleware, controller.getComments);
  router.post('/comments', authMiddleware, validate(createCommentSchema), controller.createComment);
  router.patch(
    '/comments/:commentId',
    authMiddleware,
    validate(updateCommentSchema),
    controller.updateComment,
  );
  router.delete('/comments/:commentId', authMiddleware, controller.deleteComment);

  return router;
}
