import type { Context } from 'koa';

import type { UsersService } from './users.service';

/**
 * Users controller handling HTTP requests
 */
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    getProfile = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { user, fromCache } = await this.usersService.getProfile(userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = user;
    };

    getPublicProfile = async (ctx: Context): Promise<void> => {
        const { username } = ctx.params;
        const user = await this.usersService.getPublicProfile(username);
        ctx.body = user;
    };

    updateProfile = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const user = await this.usersService.updateProfile(userId, ctx.request.body as Record<string, unknown>);
        ctx.body = user;
    };

    updatePassword = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const result = await this.usersService.updatePassword(userId, ctx.request.body as { currentPassword: string; newPassword: string });
        ctx.body = result;
    };

    deleteAccount = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const result = await this.usersService.deleteAccount(userId);
        ctx.body = result;
    };

    getStats = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { stats, fromCache } = await this.usersService.getStats(userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = stats;
    };
}
