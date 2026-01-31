/**
 * team-level permissions 
 */
export const TeamPermission = {
    TEAM_VIEW: 'team:view',
    TEAM_UPDATE: 'team:update',
    TEAM_DELETE: 'team:delete',
    TEAM_TRANSFER: 'team:transfer',

    MEMBER_VIEW: 'member:view',
    MEMBER_INVITE: 'member:invite',
    MEMBER_REMOVE: 'member:remove',
    MEMBER_UPDATE_ROLE: 'member:update_role',

    TASK_VIEW: 'task:view',
    TASK_CREATE: 'task:create',
    TASK_UPDATE_OWN: 'task:update_own',
    TASK_UPDATE_ANY: 'task:update_any',
    TASK_DELETE_OWN: 'task:delete_own',
    TASK_DELETE_ANY: 'task:delete_any',
    TASK_ASSIGN: 'task:assign',
    TASK_COMPLETE: 'task:complete',

    FOLDER_VIEW: 'folder:view',
    FOLDER_CREATE: 'folder:create',
    FOLDER_UPDATE: 'folder:update',
    FOLDER_DELETE: 'folder:delete',

    COMMENT_VIEW: 'comment:view',
    COMMENT_CREATE: 'comment:create',
    COMMENT_DELETE_OWN: 'comment:delete_own',
    COMMENT_DELETE_ANY: 'comment:delete_any',

    ACTIVITY_VIEW: 'activity:view',
} as const;

export type TeamPermissionType = (typeof TeamPermission)[keyof typeof TeamPermission];
