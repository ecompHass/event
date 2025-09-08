'use client';

import { ReactNode } from 'react';
import { UserType } from '@event-platform/shared-types';
import { useUserProfile } from '@/hooks/useUserProfile';

interface ConditionalRenderProps {
  children: ReactNode;
  condition?: 'authenticated' | 'unauthenticated';
  userType?: UserType;
  hasRole?: UserType | UserType[];
  customCondition?: boolean;
}

/**
 * Lightweight wrapper for conditional rendering based on user state
 */
export const ConditionalRender = ({
  children,
  condition,
  userType,
  hasRole: requiredRole,
  customCondition,
}: ConditionalRenderProps) => {
  const { isAuthenticated, userType: currentUserType, hasRole } = useUserProfile();

  // Check custom condition first
  if (customCondition !== undefined) {
    return customCondition ? <>{children}</> : null;
  }

  // Check authentication condition
  if (condition === 'authenticated' && !isAuthenticated) {
    return null;
  }
  
  if (condition === 'unauthenticated' && isAuthenticated) {
    return null;
  }

  // Check specific user type
  if (userType && currentUserType !== userType) {
    return null;
  }

  // Check role requirement
  if (requiredRole && !hasRole(requiredRole)) {
    return null;
  }

  return <>{children}</>;
};

export default ConditionalRender;