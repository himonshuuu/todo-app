import type { Context, Next } from 'koa';

import { AuthorizationError, ForbiddenError } from '../errors';
import type { TeamPermissionType } from './permissions';
import type { TeamRoleType } from './roles';
import type { RBACService } from './rbac.service';

let rbacService: RBACService | null = null;

export function setRBACService(service: RBACService): void {
    rbacService = service;
}

function getRBACService(): RBACService {
    if (!rbacService) {
        throw new Error('RBAC service not initialized. Call setRBACService first.');
    }
    return rbacService;
}

/**
 * middlware to require a specific team permission
 * expects teamId in ctx.params
 */
export function requireTeamPermission(permission: TeamPermissionType) {
    return async (ctx: Context, next: Next) => {
        if (!ctx.state.user) {
            throw new AuthorizationError('Authentication required');
        }

        const teamId = ctx.params.teamId;
        if (!teamId) {
            throw new ForbiddenError('Team ID is required');
        }

        const userId = ctx.state.user.id;
        const service = getRBACService();

        await service.assertPermission(userId, teamId, permission);

        const role = await service.getUserTeamRole(userId, teamId);
        ctx.state.teamRole = role;
        ctx.state.teamPermissions = await service.getUserPermissions(userId, teamId);

        await next();
    };
}

/**
 * middleware to require at least a specific role
 */
export function requireTeamRole(minimumRole: TeamRoleType) {
    return async (ctx: Context, next: Next) => {
        if (!ctx.state.user) {
            throw new AuthorizationError('Authentication required');
        }

        const teamId = ctx.params.teamId;
        if (!teamId) {
            throw new ForbiddenError('Team ID is required');
        }

        const userId = ctx.state.user.id;
        const service = getRBACService();

        await service.assertRole(userId, teamId, minimumRole);

        const role = await service.getUserTeamRole(userId, teamId);
        ctx.state.teamRole = role;

        await next();
    };
}

/**
 * middleware to require any team access (member or owner)
 */
export function requireTeamAccess() {
    return async (ctx: Context, next: Next) => {
        if (!ctx.state.user) {
            throw new AuthorizationError('Authentication required');
        }

        const teamId = ctx.params.teamId;
        if (!teamId) {
            throw new ForbiddenError('Team ID is required');
        }

        const userId = ctx.state.user.id;
        const service = getRBACService();

        await service.assertTeamAccess(userId, teamId);

        const role = await service.getUserTeamRole(userId, teamId);
        ctx.state.teamRole = role;
        ctx.state.teamPermissions = await service.getUserPermissions(userId, teamId);

        await next();
    };
}
