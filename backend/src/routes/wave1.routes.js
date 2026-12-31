import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getParentOverview,
  getNotices,
  createNotice,
  toggleArchiveNotice,
  getCertificates,
  requestCertificate,
  updateCertificateStatus,
  getRolePermissions,
  upsertRolePermission,
  getMyLogs,
  getAbsenceLogs,
  submitAbsenceReason,
  reviewAbsenceLog,
} from '../controllers/wave1.controller.js';

const router = Router();

router.use(authenticate);

// Parent Portal
router.get('/parent/overview', authorize('parent', 'super_admin', 'admin'), getParentOverview);

// Internal Notice Board
router.get('/notices', getNotices);
router.post(
  '/notices',
  authorize(
    'super_admin',
    'admin',
    'management',
    'principal',
    'vice_principal',
    'dean',
    'hod',
    'coe_admin',
    'placement_officer'
  ),
  createNotice
);
router.patch(
  '/notices/:id/archive',
  authorize('super_admin', 'admin', 'principal', 'hod'),
  toggleArchiveNotice
);

// Certificate Management
router.get('/certificates', getCertificates);
router.post('/certificates', requestCertificate);
router.patch(
  '/certificates/:id/status',
  authorize('super_admin', 'admin', 'principal', 'vice_principal', 'coe_admin', 'hod'),
  updateCertificateStatus
);

// Role Permissions
router.get('/role-permissions', authorize('super_admin', 'admin'), getRolePermissions);
router.put('/role-permissions/:role', authorize('super_admin'), upsertRolePermission);

// My Activity & Login Logs (Student & All Authenticated Users)
router.get('/my-logs', getMyLogs);

// Student Absence & Leave Reason Logs
router.get('/absence-logs', getAbsenceLogs);
router.patch('/absence-logs/:id/reason', authorize('student'), submitAbsenceReason);
router.patch(
  '/absence-logs/:id/review',
  authorize('super_admin', 'admin', 'principal', 'hod', 'faculty'),
  reviewAbsenceLog
);

export default router;
