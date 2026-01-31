import type { Context } from 'koa';

import type { TeamMembersService } from './team-members.service';
import type { AddMemberDTO, UpdateMemberDTO } from './team-members.validator';

export class TeamMembersController {
    constructor(private readonly teamMembersService: TeamMembersService) { }

    getMembers = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const { members, fromCache } = await this.teamMembersService.getMembers(teamId, userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { members };
    };

    addMember = async (ctx: Context): Promise<void> => {
        const actorId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const member = await this.teamMembersService.addMember(teamId, actorId, ctx.request.body as AddMemberDTO);
        ctx.status = 201;
        ctx.body = member;
    };

    updateMember = async (ctx: Context): Promise<void> => {
        const actorId = ctx.state.user.id;
        const { teamId, memberId } = ctx.params;
        const member = await this.teamMembersService.updateMember(
            teamId,
            memberId,
            actorId,
            ctx.request.body as UpdateMemberDTO
        );
        ctx.body = member;
    };

    removeMember = async (ctx: Context): Promise<void> => {
        const actorId = ctx.state.user.id;
        const { teamId, memberId } = ctx.params;
        const result = await this.teamMembersService.removeMember(teamId, memberId, actorId);
        ctx.body = result;
    };

    leaveTeam = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { teamId } = ctx.params;
        const result = await this.teamMembersService.leaveTeam(teamId, userId);
        ctx.body = result;
    };
}
