export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  HOD: 'hod',
  FACULTY: 'faculty',
  STUDENT: 'student',
  STAFF: 'staff',
};

/**
 * Route path patterns each role is allowed to access.
 * Using prefix matching: a role can access any path that starts with one of its patterns.
 */
export const PERMISSIONS = {
  super_admin: ['*'], // all routes

  admin: [
    '/dashboard',
    '/master-settings',
    '/academics',
    '/reports',
  ],

  hod: [
    '/dashboard',
    '/academics',
    '/reports',
  ],

  faculty: [
    '/dashboard',
    '/academics/faculty-dashboard',
    '/academics/lesson-plans',
    '/academics/staff-lesson-plans',
    '/academics/attendance',
    '/academics/unlock-attendance',
    '/academics/internal-marks',
    '/academics/timetable',
    '/academics/academic-calendar',
    '/academics/internal-exam-attendance',
    '/academics/practical-marks',
    '/academics/theory-marks',
    '/reports/attendance',
    '/reports/marks',
    '/reports/faculty',
  ],

  student: [
    '/dashboard',
    '/academics/hall-tickets',
    '/academics/student-attendance',
    '/reports/attendance',
  ],

  staff: [
    '/dashboard',
    '/master-settings/users',
    '/master-settings/upload-profile',
  ],
};

/**
 * Check if a user role has permission to access a given path.
 * Super admin bypasses all checks.
 * @param {string} userRole
 * @param {string[]} allowedRoles
 * @returns {boolean}
 */
export const hasPermission = (userRole, allowedRoles) => {
  if (!userRole || !allowedRoles) return false;
  return allowedRoles.includes(userRole);
};

/**
 * Check if a role can access a specific route path.
 * @param {string} role
 * @param {string} path
 * @returns {boolean}
 */
export const canAccessPath = (role, path) => {
  if (!role || !path) return false;
  const allowed = PERMISSIONS[role] || [];
  if (allowed.includes('*')) return true;
  return allowed.some((pattern) => path.startsWith(pattern));
};
