import { Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  toggleUserStatus,
  uploadProfilePhoto,
  resetUserCredentials,
} from '../controllers/user.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validateRequest.js';
import { createUserSchema, updateUserSchema, updateRoleSchema } from '../validators/user.validator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Multer: disk storage in backend/uploads/profiles, 2MB limit, images only
const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, path.join(__dirname, '..', '..', 'uploads', 'profiles'));
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `photo-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// All routes require authentication
router.use(authenticate);

router.get('/', authorize('admin', 'super_admin'), getAllUsers);
router.post('/', authorize('admin', 'super_admin'), validateRequest(createUserSchema), createUser);

router.get('/:id', getUserById);
router.patch('/:id', authorize('admin', 'super_admin'), validateRequest(updateUserSchema), updateUser);

router.patch('/:id/role', authorize('super_admin'), validateRequest(updateRoleSchema), updateUserRole);
router.patch('/:id/status', authorize('admin', 'super_admin'), toggleUserStatus);
router.patch('/:id/reset-credentials', authorize('admin', 'super_admin'), resetUserCredentials);
router.post('/:id/photo', upload.single('photo'), uploadProfilePhoto);

export default router;
