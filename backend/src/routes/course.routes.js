import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  toggleCourseStatus,
} from '../controllers/course.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import { createCourseSchema, updateCourseSchema } from '../validators/academic.validator.js';

const router = Router();

// All course routes require authentication
router.use(authenticate);

router.get('/', getCourses);
router.get('/:id', getCourseById);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createCourseSchema),
  createCourse
);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateCourseSchema),
  updateCourse
);
router.patch('/:id/status', authorize('super_admin', 'admin'), toggleCourseStatus);

export default router;
