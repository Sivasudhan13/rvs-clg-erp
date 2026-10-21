import { Router } from 'express';
import {
  getProgramCourses,
  getProgramCourseById,
  createProgramCourse,
  updateProgramCourse,
  deleteProgramCourse,
  bulkCreateProgramCourses,
} from '../controllers/programCourse.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  createProgramCourseSchema,
  updateProgramCourseSchema,
  bulkProgramCourseSchema,
} from '../validators/academic.validator.js';

const router = Router();

// All program-course routes require authentication
router.use(authenticate);

router.get('/', getProgramCourses);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createProgramCourseSchema),
  createProgramCourse
);
// Register /bulk before /:id to avoid route shadowing
router.post(
  '/bulk',
  authorize('super_admin', 'admin'),
  validateRequest(bulkProgramCourseSchema),
  bulkCreateProgramCourses
);
router.get('/:id', getProgramCourseById);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateProgramCourseSchema),
  updateProgramCourse
);
router.delete('/:id', authorize('super_admin', 'admin'), deleteProgramCourse);

export default router;
