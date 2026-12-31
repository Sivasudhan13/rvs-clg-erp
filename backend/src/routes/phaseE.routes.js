import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getOutcomeMappings,
  saveOutcomeMapping,
  getLiveAccreditationMetrics,
  getAccreditationRecords,
  createAccreditationRecord,
  verifyAccreditationRecord,
} from '../controllers/phaseE.controller.js';

const router = Router();
router.use(authenticate);

const STAFF_ROLES = [
  'super_admin',
  'admin',
  'management',
  'principal',
  'vice_principal',
  'dean',
  'hod',
  'faculty',
  'academic_coordinator',
  'coe_admin',
];

// OBE (CO-PO-PSO)
router.get('/obe', authorize(...STAFF_ROLES), getOutcomeMappings);
router.post('/obe', authorize(...STAFF_ROLES), saveOutcomeMapping);

// NAAC / NBA / NIRF / IQAC
router.get('/accreditation/live-metrics', authorize(...STAFF_ROLES), getLiveAccreditationMetrics);
router.get('/accreditation', authorize(...STAFF_ROLES), getAccreditationRecords);
router.post('/accreditation', authorize(...STAFF_ROLES), createAccreditationRecord);
router.patch(
  '/accreditation/:id/verify',
  authorize('super_admin', 'admin', 'principal', 'dean', 'hod'),
  verifyAccreditationRecord
);

export default router;
