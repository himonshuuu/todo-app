import { useTeamStore } from '../../stores/teamStore';
import { RolePermissions, TeamPermissionType, TeamRoleType } from './permissions';

/**
 * Hook to check RBAC permissions for the current team or a specific team
 */
export function useRBAC(teamId?: string) {
  const { teams, currentTeam } = useTeamStore();

  // Determine the user's role in the target team
  let role: string | undefined;

  if (teamId) {
    // Look up role in the teams list
    const team = teams.find((t) => t.id === teamId);
    role = team?.myRole;
  } else {
    // Use current team's role
    role = currentTeam?.myRole;
  }

  /**
   * Check if the user has a specific permission
   */
  const can = (permission: TeamPermissionType): boolean => {
    if (!role) return false;

    // Check local matrix
    const permissions = RolePermissions[role as TeamRoleType];
    return permissions?.includes(permission) ?? false;
  };

  /**
   * Check if the user has a specific role (or higher in hierarchy if needed, but for now simple equality)
   */
  const hasRole = (targetRole: TeamRoleType): boolean => {
    return role === targetRole;
  };

  return {
    can,
    hasRole,
    role: role as TeamRoleType | undefined,
  };
}
