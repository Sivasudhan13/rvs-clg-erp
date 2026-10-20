import { useCallback } from 'react';
import { useAuth } from './useAuth.js';
import { canAccessPath, hasPermission } from '../config/permissions.js';

/**
 * Returns permission utilities based on the current authenticated user.
 */
export const usePermissions = () => {
  const { user } = useAuth();
  const userRole = user?.role || null;

  /**
   * Check if the user's role is in the given allowed roles array.
   * @param {string[]} allowedRoles
   */
  const hasRole = useCallback(
    (allowedRoles) => hasPermission(userRole, allowedRoles),
    [userRole]
  );

  /**
   * Check if the user can access a given route path.
   * @param {string} path
   */
  const can = useCallback(
    (path) => canAccessPath(userRole, path),
    [userRole]
  );

  return { can, hasRole, userRole };
};
