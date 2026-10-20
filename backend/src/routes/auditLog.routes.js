import { Router } from 'express';
import { getAuditLogs } from '../controllers/auditLog.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';

const router = Router();

router.get('/', authenticate, authorize('super_admin', 'admin'), getAuditLogs);

export default router;
