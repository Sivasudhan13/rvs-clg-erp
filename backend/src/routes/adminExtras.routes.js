import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getHalls,
  createHall,
  updateHall,
  getAttendanceRevisions,
  createAttendanceRevision,
  reviewAttendanceRevision,
  promoteBatchStudents,
  assignBatchRoles,
  getReportsSummary,
} from '../controllers/adminExtras.controller.js';

const router = Router();

router.use(authenticate);

// Halls / Classrooms
router.get('/halls', getHalls);
router.post('/halls', authorize('super_admin', 'admin', 'coe_admin'), createHall);
router.patch('/halls/:id', authorize('super_admin', 'admin', 'coe_admin'), updateHall);

// Attendance Revisions (Unlock Attendance)
router.get('/attendance-revisions', authorize('super_admin', 'admin', 'hod', 'faculty'), getAttendanceRevisions);
router.post('/attendance-revisions', authorize('super_admin', 'admin', 'hod', 'faculty'), createAttendanceRevision);
router.patch('/attendance-revisions/:id', authorize('super_admin', 'admin', 'hod'), reviewAttendanceRevision);

// Student Promotion & Batch Advisor/Tutor/Coordinator Assignment
router.post('/students/promote', authorize('super_admin', 'admin'), promoteBatchStudents);
router.patch('/batches/:id/class-roles', authorize('super_admin', 'admin', 'hod'), assignBatchRoles);

// Reports Summary
router.get('/reports/summary', authorize('super_admin', 'admin', 'principal', 'vice_principal', 'dean', 'hod', 'faculty'), getReportsSummary);

export default router;
