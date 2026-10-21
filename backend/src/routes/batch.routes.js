import { Router } from 'express';
import {
  getBatches,
  getBatchById,
  createBatch,
  updateBatch,
  toggleBatchStatus,
} from '../controllers/batch.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import { createBatchSchema, updateBatchSchema } from '../validators/academic.validator.js';

const router = Router();

// All batch routes require authentication
router.use(authenticate);

router.get('/', getBatches);
router.get('/:id', getBatchById);
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validateRequest(createBatchSchema),
  createBatch
);
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validateRequest(updateBatchSchema),
  updateBatch
);
router.patch('/:id/status', authorize('super_admin', 'admin'), toggleBatchStatus);

export default router;
