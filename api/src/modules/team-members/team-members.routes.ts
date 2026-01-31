import Router from '@koa/router';
import type { Middleware } from 'koa';

import { validate } from '@platform/http/middleware';
import { requireTeamPermission, TeamPermission } from '@shared/rbac';
import type { TeamMembersController } from './team-members.controller';
import { addMemberSchema, updateMemberSchema } from './team-members.validator';

export function createTeamMembersRoutes(
  controller: TeamMembersController,
  authMiddleware: Middleware,
): Router {
  const router = new Router({ prefix: '/teams/:teamId/members' });

  router.get('/', authMiddleware, controller.getMembers);

  router.post(
    '/',
    authMiddleware,
    requireTeamPermission(TeamPermission.MEMBER_INVITE),
    validate(addMemberSchema),
    controller.addMember,
  );

  router.patch(
    '/:memberId',
    authMiddleware,
    requireTeamPermission(TeamPermission.MEMBER_UPDATE_ROLE),
    validate(updateMemberSchema),
    controller.updateMember,
  );

  router.delete(
    '/:memberId',
    authMiddleware,
    requireTeamPermission(TeamPermission.MEMBER_REMOVE),
    controller.removeMember,
  );

  router.post('/leave', authMiddleware, controller.leaveTeam);

  return router;
}
