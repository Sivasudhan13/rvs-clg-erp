import { Router } from 'express';
import {
  getPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  toggleProgramStatus,
} from '../controllers/program.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import { createProgramSchema, updateProgramSchema } from '../validators/academic.validator.js';

const router = Router();

// All program routes require authentication
router.use(authenticate);

router.get('/', getPrograms);
router.get('/:id', getProgramById);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createProgramSchema),
  createProgram
);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateProgramSchema),
  updateProgram
);
router.patch('/:id/status', authorize('super_admin', 'admin'), toggleProgramStatus);

export default router;
