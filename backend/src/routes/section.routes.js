import { Router } from 'express';
import {
  getSections,
  getSectionById,
  createSection,
  updateSection,
  toggleSectionStatus,
} from '../controllers/section.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import { createSectionSchema, updateSectionSchema } from '../validators/academic.validator.js';

const router = Router();

// All section routes require authentication
router.use(authenticate);

router.get('/', getSections);
router.get('/:id', getSectionById);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createSectionSchema),
  createSection
);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateSectionSchema),
  updateSection
);
router.patch('/:id/status', authorize('super_admin', 'admin'), toggleSectionStatus);

export default router;
