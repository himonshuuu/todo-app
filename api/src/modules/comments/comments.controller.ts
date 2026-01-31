import type { Context } from 'koa';

import type { CommentsService } from './comments.service';

/**
 * Comments controller handling HTTP requests
 */
export class CommentsController {
    constructor(private readonly commentsService: CommentsService) { }

    getComments = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const { comments } = await this.commentsService.getComments(taskId, userId);
        ctx.body = { comments };
    };

    createComment = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const comment = await this.commentsService.createComment(userId, ctx.request.body as { content: string; taskId: string });
        ctx.status = 201;
        ctx.body = comment;
    };

    updateComment = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { commentId } = ctx.params;
        const comment = await this.commentsService.updateComment(commentId, userId, ctx.request.body as { content: string });
        ctx.body = comment;
    };

    deleteComment = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { commentId } = ctx.params;
        const result = await this.commentsService.deleteComment(commentId, userId);
        ctx.body = result;
    };
}
