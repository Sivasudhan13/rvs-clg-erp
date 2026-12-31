import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  // Students
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  // Faculty
  getAllFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  // Courses
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  // Batches
  getAllBatches,
  getBatchById,
  createBatch,
  updateBatch,
  // Regulations
  getAllRegulations,
  getRegulationById,
  createRegulation,
  updateRegulation,
  // Programs
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  // Academic Years
  getAllAcademicYears,
  getAcademicYearById,
  createAcademicYear,
  updateAcademicYear,
  // Timetable
  getTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  // Lesson Plans
  getLessonPlans,
  getLessonPlanById,
  createLessonPlan,
  updateLessonPlan,
  // Attendance
  getAttendance,
  createAttendance,
  updateAttendance,
  // Assessments
  getAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  // Mark Entries
  getMarkEntries,
  upsertMarkEntry,
} from '../controllers/academics.controller.js';

const router = Router();

// All academics routes require authentication
router.use(authenticate);

// ─── Students ────────────────────────────────────────────────────────────────
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.post('/students', authorize('super_admin', 'admin'), createStudent);
router.patch('/students/:id', authorize('super_admin', 'admin'), updateStudent);

// ─── Faculty ─────────────────────────────────────────────────────────────────
router.get('/faculty', getAllFaculty);
router.get('/faculty/:id', getFacultyById);
router.post('/faculty', authorize('super_admin', 'admin'), createFaculty);
router.patch('/faculty/:id', authorize('super_admin', 'admin', 'hod'), updateFaculty);

// ─── Courses ─────────────────────────────────────────────────────────────────
router.get('/courses', getAllCourses);
router.get('/courses/:id', getCourseById);
router.post('/courses', authorize('super_admin', 'admin', 'hod'), createCourse);
router.patch('/courses/:id', authorize('super_admin', 'admin', 'hod'), updateCourse);

// ─── Batches ─────────────────────────────────────────────────────────────────
router.get('/batches', getAllBatches);
router.get('/batches/:id', getBatchById);
router.post('/batches', authorize('super_admin', 'admin'), createBatch);
router.patch('/batches/:id', authorize('super_admin', 'admin'), updateBatch);

// ─── Regulations ─────────────────────────────────────────────────────────────
router.get('/regulations', getAllRegulations);
router.get('/regulations/:id', getRegulationById);
router.post('/regulations', authorize('super_admin', 'admin'), createRegulation);
router.patch('/regulations/:id', authorize('super_admin', 'admin'), updateRegulation);

// ─── Programs ────────────────────────────────────────────────────────────────
router.get('/programs', getAllPrograms);
router.get('/programs/:id', getProgramById);
router.post('/programs', authorize('super_admin', 'admin'), createProgram);
router.patch('/programs/:id', authorize('super_admin', 'admin'), updateProgram);

// ─── Academic Years ───────────────────────────────────────────────────────────
router.get('/academic-years', getAllAcademicYears);
router.get('/academic-years/:id', getAcademicYearById);
router.post('/academic-years', authorize('super_admin', 'admin'), createAcademicYear);
router.patch('/academic-years/:id', authorize('super_admin', 'admin'), updateAcademicYear);

// ─── Timetable ───────────────────────────────────────────────────────────────
router.get('/timetable', getTimetable);
router.post('/timetable', authorize('super_admin', 'admin', 'hod', 'coe_admin'), createTimetableEntry);
router.patch('/timetable/:id', authorize('super_admin', 'admin', 'hod', 'coe_admin'), updateTimetableEntry);
router.delete('/timetable/:id', authorize('super_admin', 'admin'), deleteTimetableEntry);

// ─── Lesson Plans ─────────────────────────────────────────────────────────────
router.get('/lesson-plans', getLessonPlans);
router.get('/lesson-plans/:id', getLessonPlanById);
router.post('/lesson-plans', authorize('super_admin', 'admin', 'hod', 'faculty'), createLessonPlan);
router.patch('/lesson-plans/:id', authorize('super_admin', 'admin', 'hod', 'faculty'), updateLessonPlan);

// ─── Attendance ───────────────────────────────────────────────────────────────
router.get('/attendance', authorize('super_admin', 'admin', 'principal', 'hod', 'faculty'), getAttendance);
router.post('/attendance', authorize('super_admin', 'admin', 'hod', 'faculty'), createAttendance);
router.patch('/attendance/:id', authorize('super_admin', 'admin', 'hod', 'faculty'), updateAttendance);

// ─── Assessments ─────────────────────────────────────────────────────────────
router.get('/assessments', getAssessments);
router.get('/assessments/:id', getAssessmentById);
router.post('/assessments', authorize('super_admin', 'admin', 'hod', 'faculty', 'coe_admin'), createAssessment);
router.patch('/assessments/:id', authorize('super_admin', 'admin', 'hod', 'faculty', 'coe_admin'), updateAssessment);

// ─── Mark Entries ─────────────────────────────────────────────────────────────
router.get('/marks', getMarkEntries);
router.post('/marks', authorize('super_admin', 'admin', 'hod', 'faculty', 'coe_admin'), upsertMarkEntry);

export default router;
