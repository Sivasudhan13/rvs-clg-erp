import { Router } from 'express';
import {
  getAcademicYears,
  getAcademicYearById,
  createAcademicYear,
  updateAcademicYear,
  toggleAcademicYearStatus,
  setActiveAcademicYear,
} from '../controllers/academicYear.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  createAcademicYearSchema,
  updateAcademicYearSchema,
} from '../validators/academic.validator.js';

const router = Router();

// All academic-year routes require authentication
router.use(authenticate);

router.get('/', getAcademicYears);
router.get('/:id', getAcademicYearById);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createAcademicYearSchema),
  createAcademicYear
);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateAcademicYearSchema),
  updateAcademicYear
);
router.patch('/:id/status', authorize('super_admin', 'admin'), toggleAcademicYearStatus);
router.patch('/:id/activate', authorize('super_admin', 'admin'), setActiveAcademicYear);

export default router;
