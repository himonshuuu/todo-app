import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import type { FoldersController } from './folders.controller';
import { createFolderSchema, reorderFoldersSchema, updateFolderSchema } from './folders.validator';

/**
 * Create folders routes
 */
export function createFoldersRoutes(
  controller: FoldersController,
  authMiddleware: Middleware,
): Router {
  const router = new Router({ prefix: '/folders' });

  router.get('/', authMiddleware, controller.getFolders);
  router.get('/:folderId', authMiddleware, controller.getFolder);
  router.post('/', authMiddleware, validate(createFolderSchema), controller.createFolder);
  router.patch('/:folderId', authMiddleware, validate(updateFolderSchema), controller.updateFolder);
  router.delete('/:folderId', authMiddleware, controller.deleteFolder);
  router.post(
    '/reorder',
    authMiddleware,
    validate(reorderFoldersSchema),
    controller.reorderFolders,
  );

  return router;
}
