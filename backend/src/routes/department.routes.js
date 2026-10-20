import { Router } from 'express';
import {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  toggleDepartmentStatus,
} from '../controllers/department.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  createDepartmentSchema,
  updateDepartmentSchema,
} from '../validators/department.validator.js';

const router = Router();

// Public routes
router.get('/', getAllDepartments);
router.get('/:id', getDepartmentById);

// Protected routes — require authentication and appropriate role
router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin'),
  validateRequest(createDepartmentSchema),
  createDepartment
);

router.patch(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin', 'hod'),
  validateRequest(updateDepartmentSchema),
  updateDepartment
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('super_admin', 'admin'),
  toggleDepartmentStatus
);

export default router;
