export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGEMENT: 'management',
  PRINCIPAL: 'principal',
  VICE_PRINCIPAL: 'vice_principal',
  DEAN: 'dean',
  HOD: 'hod',
  FACULTY: 'faculty',
  ACADEMIC_COORDINATOR: 'academic_coordinator',
  COE_ADMIN: 'coe_admin',
  ACCOUNTS_ADMIN: 'accounts_admin',
  ADMISSION_ADMIN: 'admission_admin',
  PLACEMENT_OFFICER: 'placement_officer',
  TRAINING_OFFICER: 'training_officer',
  LIBRARIAN: 'librarian',
  HR_ADMIN: 'hr_admin',
  INVENTORY_ADMIN: 'inventory_admin',
  LAB_INCHARGE: 'lab_incharge',
  STUDENT: 'student',
  PARENT: 'parent',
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
    '/admissions',
    '/accounts',
    '/placement',
    '/coe',
    '/accreditation',
    '/reports',
    '/notices',
    '/certificates',
    '/student-logs',
    '/accreditation',
  ],

  management: ['/dashboard', '/academics', '/admissions', '/accounts', '/placement', '/reports', '/notices'],
  principal: ['/dashboard', '/master-settings', '/academics', '/admissions', '/accounts', '/placement', '/coe', '/accreditation', '/reports', '/notices', '/certificates', '/student-logs'],
  vice_principal: ['/dashboard', '/academics', '/reports', '/notices', '/certificates'],
  dean: ['/dashboard', '/academics', '/reports', '/notices'],
  coe_admin: ['/dashboard', '/coe', '/academics', '/reports', '/notices', '/certificates'],
  accounts_admin: ['/dashboard', '/accounts', '/reports', '/notices'],
  admission_admin: ['/dashboard', '/admissions', '/academics/students', '/reports', '/notices'],
  placement_officer: ['/dashboard', '/placement', '/academics/students', '/reports', '/notices'],
  training_officer: ['/dashboard', '/placement', '/academics/students', '/notices'],
  librarian: ['/dashboard', '/notices'],
  hr_admin: ['/dashboard', '/master-settings/users', '/master-settings/create-staff', '/notices'],
  inventory_admin: ['/dashboard', '/notices'],
  lab_incharge: ['/dashboard', '/academics', '/notices'],
  academic_coordinator: ['/dashboard', '/academics', '/reports', '/notices'],

  hod: [
    '/dashboard',
    '/academics',
    '/reports',
    '/notices',
    '/certificates',
    '/student-logs',
    '/accreditation',
  ],

  faculty: [
    '/dashboard',
    '/academics/faculty-dashboard',
    '/academics/students',
    '/academics/lesson-plans',
    '/academics/staff-lesson-plans',
    '/academics/attendance',
    '/academics/unlock-attendance',
    '/academics/internal-marks',
    '/academics/timetable',
    '/academics/study-materials',
    '/academics/assignments',
    '/academics/question-bank',
    '/academics/course-files',
    '/academics/deadlines',
    '/academics/mentoring',
    '/academics/activities',
    '/academics/academic-calendar',
    '/academics/internal-exam-attendance',
    '/academics/practical-marks',
    '/academics/theory-marks',
    '/academics/ese-valuation',
    '/academics/results',
    '/academics/result-check',
    '/reports/attendance',
    '/reports/results',
    '/reports/faculty',
    '/reports/lesson-plans',
    '/reports/students',
    '/notices',
    '/student-logs',
  ],

  student: [
    '/dashboard',
    '/academics/study-materials',
    '/academics/assignments',
    '/academics/question-bank',
    '/academics/mentoring',
    '/academics/activities',
    '/academics/timetable',
    '/academics/hall-tickets',
    '/academics/results',
    '/academics/result-check',
    '/notices',
    '/certificates',
    '/student-logs',
    '/my-fees',
    '/placement',
  ],

  parent: [
    '/dashboard',
    '/notices',
    '/my-fees',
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
