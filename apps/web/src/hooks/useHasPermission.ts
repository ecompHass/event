import { UserType } from '@event-platform/shared-types';
import { useUserProfile } from '@/hooks/useUserProfile';

interface PermissionHook {
  hasPermission: (requiredRole: UserType | UserType[]) => boolean;
  canCreateEvents: boolean;
  canAccessAdmin: boolean;
  canViewEnrollments: boolean;
  canManageUsers: boolean;
  isAuthenticated: boolean;
}

/**
 * Hook for checking user permissions in components
 */
export const useHasPermission = (): PermissionHook => {
  const {
    hasRole,
    canCreateEvents,
    canAccessAdmin,
    canViewEnrollments,
    isAuthenticated,
  } = useUserProfile();

  const hasPermission = (requiredRole: UserType | UserType[]): boolean => {
    return hasRole(requiredRole);
  };

  const canManageUsers = hasRole(UserType.ADMIN);

  return {
    hasPermission,
    canCreateEvents,
    canAccessAdmin,
    canViewEnrollments,
    canManageUsers,
    isAuthenticated,
  };
};