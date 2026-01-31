import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import type { InvitationsController } from './invitations.controller';
import { createInvitationSchema } from './invitations.validator';

/**
 * Create invitations routes
 */
export function createInvitationsRoutes(
  controller: InvitationsController,
  authMiddleware: Middleware,
): Router {
  const router = new Router({ prefix: '' });

  router.get('/invitations/me', authMiddleware, controller.getMyInvitations);

  router.get('/teams/:teamId/invitations', authMiddleware, controller.getTeamInvitations);
  router.post(
    '/invitations',
    authMiddleware,
    validate(createInvitationSchema),
    controller.createInvitation,
  );
  router.delete(
    '/teams/:teamId/invitations/:invitationId',
    authMiddleware,
    controller.cancelInvitation,
  );

  router.post('/invitations/:token/accept', authMiddleware, controller.acceptInvitation);
  router.post('/invitations/:token/decline', authMiddleware, controller.declineInvitation);

  return router;
}
