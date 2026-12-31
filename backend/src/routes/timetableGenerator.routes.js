import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import { autoGenerateTimetable } from '../controllers/timetableGenerator.controller.js';

const router = Router();

router.use(authenticate);

router.post(
  '/auto-generate',
  authorize('super_admin', 'admin', 'hod', 'coe_admin'),
  autoGenerateTimetable
);

export default router;
