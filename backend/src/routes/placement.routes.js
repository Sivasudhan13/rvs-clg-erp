import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getPlacementSummary,
  getCompanies,
  createCompany,
  addCompanyFollowUp,
  getDrives,
  createDrive,
  applyForDrive,
  updateApplicantStatus,
  getTrainings,
  createTraining,
  markTrainingAttendance,
} from '../controllers/placement.controller.js';

const router = Router();
router.use(authenticate);

const STAFF_ROLES = ['super_admin', 'admin', 'principal', 'management', 'placement_officer', 'training_officer', 'hod'];

router.get('/summary', authorize(...STAFF_ROLES), getPlacementSummary);

// Companies & CRM Follow-ups
router.get('/companies', authorize(...STAFF_ROLES), getCompanies);
router.post('/companies', authorize('super_admin', 'admin', 'placement_officer'), createCompany);
router.post('/companies/:id/follow-up', authorize(...STAFF_ROLES), addCompanyFollowUp);

// Drives & Student Participation
router.get('/drives', getDrives);
router.post('/drives', authorize('super_admin', 'admin', 'placement_officer'), createDrive);
router.post('/drives/:id/apply', authorize('student', ...STAFF_ROLES), applyForDrive);
router.patch('/drives/:id/applicants/:appId', authorize(...STAFF_ROLES), updateApplicantStatus);

// Training & Placement Games Attendance
router.get('/trainings', getTrainings);
router.post('/trainings', authorize(...STAFF_ROLES), createTraining);
router.post('/trainings/:id/attendance', authorize(...STAFF_ROLES), markTrainingAttendance);

export default router;
