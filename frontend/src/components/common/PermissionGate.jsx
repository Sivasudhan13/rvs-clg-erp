import React from 'react';
import { usePermissions } from '../../hooks/usePermissions.js';

/**
 * Renders children only if the current user has access to the given path
 * or has one of the provided roles.
 *
 * Props:
 *   - path (string): route path to check via canAccessPath
 *   - roles (string[]): role list to check directly (OR logic)
 *   - fallback (ReactNode): rendered when access is denied (default: null)
 */
export default function PermissionGate({ path, roles, fallback = null, children }) {
  const { can, hasRole } = usePermissions();

  let allowed = false;

  if (path) {
    allowed = can(path);
  } else if (roles) {
    allowed = hasRole(Array.isArray(roles) ? roles : [roles]);
  }

  return allowed ? children : fallback;
}
