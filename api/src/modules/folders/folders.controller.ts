import type { Context } from 'koa';

import type { FoldersService } from './folders.service';
import type { CreateFolderDTO, ReorderFoldersDTO,UpdateFolderDTO } from './folders.validator';

/**
 * Folders controller handling HTTP requests
 */
export class FoldersController {
    constructor(private readonly foldersService: FoldersService) { }

    getFolders = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const teamId = ctx.query.teamId as string | undefined;
        const { folders, fromCache } = await this.foldersService.getFolders(userId, teamId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { folders };
    };

    getFolder = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { folderId } = ctx.params;
        const { folder, fromCache } = await this.foldersService.getFolder(folderId, userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = folder;
    };

    createFolder = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const folder = await this.foldersService.createFolder(userId, ctx.request.body as CreateFolderDTO);
        ctx.status = 201;
        ctx.body = folder;
    };

    updateFolder = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { folderId } = ctx.params;
        const folder = await this.foldersService.updateFolder(folderId, userId, ctx.request.body as UpdateFolderDTO);
        ctx.body = folder;
    };

    deleteFolder = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { folderId } = ctx.params;
        const result = await this.foldersService.deleteFolder(folderId, userId);
        ctx.body = result;
    };

    reorderFolders = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const result = await this.foldersService.reorderFolders(userId, ctx.request.body as ReorderFoldersDTO);
        ctx.body = result;
    };
}
