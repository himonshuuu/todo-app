import type { Context } from 'koa';

import type { TeamsService } from './teams.service';
import type { CreateTeamDTO, UpdateTeamDTO } from './teams.validator';

export class TeamsController {
    constructor(private readonly teamsService: TeamsService) { }

    getTeams = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teams, fromCache } = await this.teamsService.getUserTeams(userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { teams };
    };

    getTeam = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const { team, fromCache } = await this.teamsService.getTeamById(teamId, userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = team;
    };

    createTeam = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const team = await this.teamsService.createTeam(userId, ctx.request.body as CreateTeamDTO);
        ctx.status = 201;
        ctx.body = team;
    };

    updateTeam = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const team = await this.teamsService.updateTeam(teamId, userId, ctx.request.body as UpdateTeamDTO);
        ctx.body = team;
    };

    deleteTeam = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const result = await this.teamsService.deleteTeam(teamId, userId);
        ctx.body = result;
    };

    getTeamStats = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const { stats, fromCache } = await this.teamsService.getTeamStats(teamId, userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = stats;
    };
}
