import { CacheKeys, invalidateAllFoldersCache, invalidateFolderCache, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { ForbiddenError, NotFoundError } from '@shared/errors';
import type { RBACService } from '@shared/rbac/rbac.service';
import { FoldersRepository } from './folders.repository';
import type { CreateFolderDTO, ReorderFoldersDTO, UpdateFolderDTO } from './folders.validator';

/**
 * Folders service handling business logic
 */
export class FoldersService {
  constructor(
    private readonly foldersRepository: FoldersRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
    private readonly rbac: RBACService,
  ) {}

  async getFolders(userId: string, teamId?: string) {
    const cacheKey = teamId ? `folders:team:${teamId}` : CacheKeys.folderList(userId);
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { folders: cached, fromCache: true };
    }

    if (teamId) {
      const hasAccess = await this.rbac.hasTeamAccess(userId, teamId);
      if (!hasAccess) {
        throw new ForbiddenError('You are not a member of this team');
      }
    }

    const folders = await this.foldersRepository.findUserFolders(userId, teamId);
    await this.cache.set(cacheKey, folders, { ttl: TTL.MEDIUM });

    return { folders, fromCache: false };
  }

  async getFolder(folderId: string, userId: string) {
    const cacheKey = CacheKeys.folder(folderId);
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { folder: cached, fromCache: true };
    }

    const folder = await this.foldersRepository.findByIdWithTasks(folderId, userId);
    if (!folder) {
      throw new NotFoundError('Folder');
    }

    await this.cache.set(cacheKey, folder, { ttl: TTL.MEDIUM });
    return { folder, fromCache: false };
  }

  async createFolder(userId: string, data: CreateFolderDTO) {
    if (data.teamId) {
      const hasPermission = await this.rbac.hasPermission(userId, data.teamId, 'folder:create');
      if (!hasPermission) {
        throw new ForbiddenError('You do not have permission to create folders in this team');
      }
    }

    const maxPosition = await this.foldersRepository.getMaxPosition(userId, data.teamId);

    const folder = await this.foldersRepository.create({
      title: data.title,
      color: data.color,
      icon: data.icon,
      description: data.description,
      position: maxPosition + 1,
      userId,
      teamId: data.teamId,
    });

    await invalidateAllFoldersCache(this.cache, userId);
    this.logger.debug('Folder created', { folderId: folder.id, userId });

    return folder;
  }

  async updateFolder(folderId: string, userId: string, data: UpdateFolderDTO) {
    const existing = await this.foldersRepository.findById(folderId, userId);
    if (!existing) {
      throw new NotFoundError('Folder');
    }

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.icon !== undefined) updateData.icon = data.icon;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.position !== undefined) updateData.position = data.position;

    const folder = await this.foldersRepository.update(folderId, updateData);
    await invalidateFolderCache(this.cache, folderId, userId);

    this.logger.debug('Folder updated', { folderId, userId });
    return folder;
  }

  async deleteFolder(folderId: string, userId: string) {
    const existing = await this.foldersRepository.findById(folderId, userId);
    if (!existing) {
      throw new NotFoundError('Folder');
    }

    await this.foldersRepository.delete(folderId);
    await invalidateFolderCache(this.cache, folderId, userId);

    this.logger.debug('Folder deleted', { folderId, userId });
    return { success: true, message: 'Folder deleted successfully' };
  }

  async reorderFolders(userId: string, data: ReorderFoldersDTO) {
    const updated = await this.foldersRepository.reorderFolders(userId, data.orders);
    await invalidateAllFoldersCache(this.cache, userId);

    this.logger.debug('Folders reordered', { userId, updated });
    return { success: true, updated };
  }
}
