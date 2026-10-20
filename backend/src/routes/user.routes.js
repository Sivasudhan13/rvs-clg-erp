import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  toggleUserStatus,
  uploadProfilePhoto as uploadProfilePhotoCtrl,
  resetUserCredentials,
} from '../controllers/user.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import { createUserSchema, updateUserSchema, updateRoleSchema } from '../validators/user.validator.js';
import { uploadProfilePhoto } from '../middleware/upload.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', authorize('admin', 'super_admin'), getAllUsers);
router.post('/', authorize('admin', 'super_admin'), validateRequest(createUserSchema), createUser);

router.get('/:id', getUserById);
router.patch('/:id', authorize('admin', 'super_admin'), validateRequest(updateUserSchema), updateUser);

router.patch('/:id/role', authorize('super_admin', 'admin'), validateRequest(updateRoleSchema), updateUserRole);
router.patch('/:id/status', authorize('admin', 'super_admin'), toggleUserStatus);
router.patch('/:id/reset-credentials', authorize('admin', 'super_admin'), resetUserCredentials);
router.patch('/:id/photo', uploadProfilePhoto, uploadProfilePhotoCtrl);

export default router;
