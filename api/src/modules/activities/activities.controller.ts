import type { Context } from 'koa';

import type { ActivitiesService } from './activities.service';

/**
 * Activities controller handling HTTP requests
 */
export class ActivitiesController {
    constructor(private readonly activitiesService: ActivitiesService) { }

    getUserActivities = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const limit = Number(ctx.query.limit) || 50;
        const offset = Number(ctx.query.offset) || 0;
        const { activities, fromCache } = await this.activitiesService.getUserActivities(userId, limit, offset);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { activities };
    };

    getTeamActivities = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const limit = Number(ctx.query.limit) || 50;
        const offset = Number(ctx.query.offset) || 0;
        const { activities, fromCache } = await this.activitiesService.getTeamActivities(teamId, userId, limit, offset);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { activities };
    };

    getTaskActivities = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const { activities } = await this.activitiesService.getTaskActivities(taskId, userId);
        ctx.body = { activities };
    };
}
