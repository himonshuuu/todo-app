import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import { requireTeamPermission, TeamPermission } from '@shared/rbac';
import type { TeamsController } from './teams.controller';
import { createTeamSchema, updateTeamSchema } from './teams.validator';

export function createTeamsRoutes(controller: TeamsController, authMiddleware: Middleware): Router {
  const router = new Router({ prefix: '/teams' });

  router.get('/', authMiddleware, controller.getTeams);
  router.get('/:teamId', authMiddleware, controller.getTeam);
  router.post('/', authMiddleware, validate(createTeamSchema), controller.createTeam);
  router.patch(
    '/:teamId',
    authMiddleware,
    requireTeamPermission(TeamPermission.TEAM_UPDATE),
    validate(updateTeamSchema),
    controller.updateTeam,
  );

  router.delete(
    '/:teamId',
    authMiddleware,
    requireTeamPermission(TeamPermission.TEAM_DELETE),
    controller.deleteTeam,
  );

  router.get(
    '/:teamId/stats',
    authMiddleware,
    requireTeamPermission(TeamPermission.TEAM_VIEW),
    controller.getTeamStats,
  );

  return router;
}
