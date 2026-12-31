import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getHallBookings,
  createHallBooking,
  cancelHallBooking,
  getGradingRules,
  createGradingRule,
  getSemesterResults,
  processStudentResult,
  publishSemesterResult,
} from '../controllers/coe.controller.js';

const router = Router();
router.use(authenticate);

const COE_ROLES = ['super_admin', 'admin', 'principal', 'coe_admin', 'hod'];

// Hall & Seminar Booking
router.get('/hall-bookings', getHallBookings);
router.post('/hall-bookings', authorize(...COE_ROLES, 'faculty', 'placement_officer'), createHallBooking);
router.patch('/hall-bookings/:id/cancel', authorize(...COE_ROLES), cancelHallBooking);

// Configurable Grading & Credit Rules
router.get('/grading-rules', authorize(...COE_ROLES, 'faculty'), getGradingRules);
router.post('/grading-rules', authorize(...COE_ROLES), createGradingRule);

// Semester Result Processing & Publish
router.get('/results', getSemesterResults);
router.post('/results/process', authorize(...COE_ROLES), processStudentResult);
router.patch('/results/:id/publish', authorize(...COE_ROLES), publishSemesterResult);

export default router;
