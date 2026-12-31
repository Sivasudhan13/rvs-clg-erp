import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getCourseFiles,
  createCourseFile,
  updateCourseFile,
  getDeadlines,
  createDeadline,
  toggleDeadlineLock,
  getMentoringRecords,
  createMentoringRecord,
  getStudentActivities,
  createStudentActivity,
  reviewStudentActivity,
} from '../controllers/phaseA.controller.js';

const router = Router();
router.use(authenticate);

// Course Files
router.get('/course-files', authorize('super_admin', 'admin', 'principal', 'hod', 'faculty'), getCourseFiles);
router.post('/course-files', authorize('super_admin', 'admin', 'hod', 'faculty'), createCourseFile);
router.patch('/course-files/:id', authorize('super_admin', 'admin', 'hod', 'faculty'), updateCourseFile);

// Deadline Locking
router.get('/deadlines', authorize('super_admin', 'admin', 'principal', 'coe_admin', 'hod', 'faculty'), getDeadlines);
router.post('/deadlines', authorize('super_admin', 'admin', 'principal', 'coe_admin'), createDeadline);
router.patch('/deadlines/:id/toggle', authorize('super_admin', 'admin', 'principal', 'coe_admin'), toggleDeadlineLock);

// Mentoring & Counselling
router.get('/mentoring', authorize('super_admin', 'admin', 'principal', 'hod', 'faculty', 'student'), getMentoringRecords);
router.post('/mentoring', authorize('super_admin', 'admin', 'hod', 'faculty'), createMentoringRecord);

// Student Activities (Achievements, Internships, Discipline, Class Committee)
router.get('/activities', getStudentActivities);
router.post('/activities', createStudentActivity);
router.patch('/activities/:id/review', authorize('super_admin', 'admin', 'principal', 'hod', 'faculty'), reviewStudentActivity);

export default router;
