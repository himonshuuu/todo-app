import { TeamPermission, type TeamPermissionType } from './permissions';
import { TeamRole, type TeamRoleType } from './roles';


export const RolePermissions: Record<TeamRoleType, TeamPermissionType[]> = {
    // owner: full control
    [TeamRole.OWNER]: Object.values(TeamPermission),

    // admin: can manage most things except deleting team or transferring ownership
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

    // member: can create and manage own content, view everything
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

    // viewer: read-only access
    [TeamRole.VIEWER]: [
        TeamPermission.TEAM_VIEW,
        TeamPermission.MEMBER_VIEW,
        TeamPermission.TASK_VIEW,
        TeamPermission.FOLDER_VIEW,
        TeamPermission.COMMENT_VIEW,
        TeamPermission.ACTIVITY_VIEW,
    ],
};


export function roleHasPermission(role: TeamRoleType, permission: TeamPermissionType): boolean {
    return RolePermissions[role]?.includes(permission) ?? false;
}


export function getRolePermissions(role: TeamRoleType): TeamPermissionType[] {
    return RolePermissions[role] ?? [];
}
