/**
 * team role hierarchy (highest to lowest)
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
 * role hierarchy for permission inheritance
 * higher index = higher privilege
 */
export const ROLE_HIERARCHY: TeamRoleType[] = [
    TeamRole.VIEWER,
    TeamRole.MEMBER,
    TeamRole.ADMIN,
    TeamRole.OWNER,
];

/**
 * get numeric weight for role comparison
 */
export function getRoleWeight(role: TeamRoleType): number {
    return ROLE_HIERARCHY.indexOf(role);
}

/**
 * check if roleA has higher or equal privilege than roleB
 */
export function hasHigherOrEqualRole(roleA: TeamRoleType, roleB: TeamRoleType): boolean {
    return getRoleWeight(roleA) >= getRoleWeight(roleB);
}
