import React, { ReactNode } from 'react';
import { TeamPermissionType } from '../lib/rbac/permissions';
import { useRBAC } from '../lib/rbac/useRBAC';

interface PermissionGateProps {
    children: ReactNode;
    permission: TeamPermissionType;
    teamId?: string;
    fallback?: ReactNode;
}

/**
 * Component that renders children only if the user has the required permission
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
    children,
    permission,
    teamId,
    fallback = null
}) => {
    const { can } = useRBAC(teamId);

    if (can(permission)) {
        return <>{children}</>;
    }

    return <>{fallback}</>;
};
