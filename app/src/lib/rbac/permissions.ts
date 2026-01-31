/**
 * Team Role Hierarchy (highest to lowest)
 * owner > admin > member > viewer
 */
export const TeamRole = {
    OWNER: 'owner',
    ADMIN: 'admin',
    MEMBER: 'member',
    VIEWER: 'viewer',
} as const;

export type TeamRoleType = (typeof TeamRole)[keyof typeof TeamRole];

/**
 * Team-level permissions
 * Must match backend definitions exactly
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

/**
 * Permission matrix: which roles have which permissions
 * This mirrors the backend's rbac/role-permissions.ts
 */
export const RolePermissions: Record<TeamRoleType, TeamPermissionType[]> = {
    // Owner: Full control
    [TeamRole.OWNER]: Object.values(TeamPermission),

    // Admin: Can manage most things except deleting team or transferring ownership
    [TeamRole.ADMIN]: [
        TeamPermission.TEAM_VIEW,
        TeamPermission.TEAM_UPDATE,
        TeamPermission.MEMBER_VIEW,
        TeamPermission.MEMBER_INVITE,
        TeamPermission.MEMBER_REMOVE,
        TeamPermission.MEMBER_UPDATE_ROLE,
        TeamPermission.TASK_VIEW,
        TeamPermission.TASK_CREATE,
        TeamPermission.TASK_UPDATE_OWN,
        TeamPermission.TASK_UPDATE_ANY,
        TeamPermission.TASK_DELETE_OWN,
        TeamPermission.TASK_DELETE_ANY,
        TeamPermission.TASK_ASSIGN,
        TeamPermission.TASK_COMPLETE,
        TeamPermission.FOLDER_VIEW,
        TeamPermission.FOLDER_CREATE,
        TeamPermission.FOLDER_UPDATE,
        TeamPermission.FOLDER_DELETE,
        TeamPermission.COMMENT_VIEW,
        TeamPermission.COMMENT_CREATE,
        TeamPermission.COMMENT_DELETE_OWN,
        TeamPermission.COMMENT_DELETE_ANY,
        TeamPermission.ACTIVITY_VIEW,
    ],

    // Member: Can create and manage own content, view everything
    [TeamRole.MEMBER]: [
        TeamPermission.TEAM_VIEW,
        TeamPermission.MEMBER_VIEW,
        TeamPermission.TASK_VIEW,
        TeamPermission.TASK_CREATE,
        TeamPermission.TASK_UPDATE_OWN,
        TeamPermission.TASK_DELETE_OWN,
        TeamPermission.TASK_COMPLETE,
        TeamPermission.FOLDER_VIEW,
        TeamPermission.FOLDER_CREATE,
        TeamPermission.COMMENT_VIEW,
        TeamPermission.COMMENT_CREATE,
        TeamPermission.COMMENT_DELETE_OWN,
        TeamPermission.ACTIVITY_VIEW,
    ],

    // Viewer: Read-only access
    [TeamRole.VIEWER]: [
        TeamPermission.TEAM_VIEW,
        TeamPermission.MEMBER_VIEW,
        TeamPermission.TASK_VIEW,
        TeamPermission.FOLDER_VIEW,
        TeamPermission.COMMENT_VIEW,
        TeamPermission.ACTIVITY_VIEW,
    ],
};
