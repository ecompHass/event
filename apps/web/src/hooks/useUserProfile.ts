import { useUser } from '@/contexts/UserContext';
import { UserType, User } from '@event-platform/shared-types';

interface UserProfileHook {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isOrganizer: boolean;
  isOrganizerOrAdmin: boolean;
  isRegularUser: boolean;
  userType: UserType | null;
  hasRole: (requiredRole: UserType | UserType[]) => boolean;
  canCreateEvents: boolean;
  canAccessAdmin: boolean;
  canViewEnrollments: boolean;
}

/**
 * Hook that provides user profile information and role-based permissions
 */
export const useUserProfile = (): UserProfileHook => {
  const { user, isLoading, isAuthenticated, hasRole } = useUser();

  const userType = user?.userType || null;
  
  // Role checks
  const isAdmin = userType === UserType.ADMIN;
  const isOrganizer = userType === UserType.ORGANIZADOR;
  const isOrganizerOrAdmin = isAdmin || isOrganizer;
  const isRegularUser = userType === UserType.USUARIO;

  // Permission checks
  const canCreateEvents = hasRole([UserType.ORGANIZADOR, UserType.ADMIN]);
  const canAccessAdmin = hasRole(UserType.ADMIN);
  const canViewEnrollments = hasRole([UserType.ORGANIZADOR, UserType.ADMIN]);

  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    isOrganizer,
    isOrganizerOrAdmin,
    isRegularUser,
    userType,
    hasRole,
    canCreateEvents,
    canAccessAdmin,
    canViewEnrollments,
  };
};