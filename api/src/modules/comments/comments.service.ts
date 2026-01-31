import { invalidateTaskCache } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ForbiddenError, NotFoundError } from '@shared/errors';
import type { RBACService } from '@shared/rbac/rbac.service';
import { CommentsRepository } from './comments.repository';
import type { CreateCommentDTO, UpdateCommentDTO } from './comments.validator';

export class CommentsService {
  constructor(
    private readonly commentsRepository: CommentsRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
  ) {}

  async getComments(taskId: string, userId: string) {
    const task = await this.commentsRepository.getTaskWithTeam(taskId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    if (task.teamId) {
      const hasAccess = await this.rbac.hasTeamAccess(userId, task.teamId);
      if (!hasAccess) {
        throw new ForbiddenError('You do not have access to this task');
      }
    }

    const comments = await this.commentsRepository.findByTask(taskId);
    return { comments };
  }

  async createComment(userId: string, data: CreateCommentDTO) {
    const task = await this.commentsRepository.getTaskWithTeam(data.taskId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    if (task.teamId) {
      const hasPermission = await this.rbac.hasPermission(userId, task.teamId, 'comment:create');
      if (!hasPermission) {
        throw new ForbiddenError('You do not have permission to comment on this task');
      }
    }

    const comment = await this.commentsRepository.create({
      content: data.content,
      taskId: data.taskId,
      userId,
    });

    await invalidateTaskCache(this.cache, data.taskId, userId, null);
    this.logger.debug('Comment created', { commentId: comment.id, taskId: data.taskId, userId });

    return comment;
  }

  async updateComment(commentId: string, userId: string, data: UpdateCommentDTO) {
    const comment = await this.commentsRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenError('You can only edit your own comments');
    }

    const updated = await this.commentsRepository.update(commentId, data.content);
    await invalidateTaskCache(this.cache, comment.taskId, userId, null);

    this.logger.debug('Comment updated', { commentId, userId });
    return updated;
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await this.commentsRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment');
    }

    const task = await this.commentsRepository.getTaskWithTeam(comment.taskId);

    const isAuthor = comment.userId === userId;
    let canDeleteAny = false;

    if (task?.teamId) {
      canDeleteAny = await this.rbac.hasPermission(userId, task.teamId, 'comment:delete_any');
    }

    if (!isAuthor && !canDeleteAny) {
      throw new ForbiddenError('You do not have permission to delete this comment');
    }

    await this.commentsRepository.delete(commentId);
    await invalidateTaskCache(this.cache, comment.taskId, userId, null);

    this.logger.debug('Comment deleted', { commentId, userId });
    return { success: true, message: 'Comment deleted successfully' };
  }
}
