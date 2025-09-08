'use client';

import { ReactNode } from 'react';
import { UserType } from '@event-platform/shared-types';
import { useUserProfile } from '@/hooks/useUserProfile';

interface ProtectedComponentProps {
  children: ReactNode;
  requiredRole?: UserType | UserType[];
  fallback?: ReactNode;
  loadingComponent?: ReactNode;
  requireAuth?: boolean;
}

/**
 * Component that conditionally renders children based on user permissions
 */
export const ProtectedComponent = ({
  children,
  requiredRole,
  fallback = null,
  loadingComponent = null,
  requireAuth = false,
}: ProtectedComponentProps) => {
  const { isLoading, isAuthenticated, hasRole } = useUserProfile();

  // Show loading state if still determining auth status
  if (isLoading) {
    return <>{loadingComponent}</>;
  }

  // Check authentication requirement
  if (requireAuth && !isAuthenticated) {
    return <>{fallback}</>;
  }

  // Check role requirement
  if (requiredRole) {
    const hasRequiredRole = hasRole(requiredRole);
    if (!hasRequiredRole) {
      return <>{fallback}</>;
    }
  }

  // User has required permissions, render children
  return <>{children}</>;
};

export default ProtectedComponent;