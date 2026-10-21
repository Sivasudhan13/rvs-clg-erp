import { Router } from 'express';
import {
  getRegulations,
  getRegulationById,
  createRegulation,
  updateRegulation,
  toggleRegulationStatus,
} from '../controllers/regulation.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  createRegulationSchema,
  updateRegulationSchema,
} from '../validators/academic.validator.js';

const router = Router();

// All regulation routes require authentication
router.use(authenticate);

router.get('/', getRegulations);
router.get('/:id', getRegulationById);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createRegulationSchema),
  createRegulation
);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateRegulationSchema),
  updateRegulation
);
router.patch('/:id/status', authorize('super_admin', 'admin'), toggleRegulationStatus);

export default router;
