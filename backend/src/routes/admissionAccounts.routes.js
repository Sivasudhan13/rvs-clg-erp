import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getAdmissions,
  createAdmission,
  updateAdmission,
  confirmAdmission,
  getAccountsSummary,
  getFeeStructures,
  createFeeStructure,
  getFeeLedgers,
  createFeeLedger,
  applyConcession,
  recordManualPayment,
} from '../controllers/admissionAccounts.controller.js';

const router = Router();

router.use(authenticate);

// ─── Admission Management ─────────────────────────────────────────
router.get(
  '/admissions',
  authorize('super_admin', 'admin', 'principal', 'management', 'admission_admin'),
  getAdmissions
);
router.post(
  '/admissions',
  authorize('super_admin', 'admin', 'admission_admin'),
  createAdmission
);
router.patch(
  '/admissions/:id',
  authorize('super_admin', 'admin', 'admission_admin'),
  updateAdmission
);
router.post(
  '/admissions/:id/confirm',
  authorize('super_admin', 'admin', 'admission_admin'),
  confirmAdmission
);

// ─── Accounts & Fee Management ────────────────────────────────────
router.get(
  '/accounts/summary',
  authorize('super_admin', 'admin', 'principal', 'management', 'accounts_admin'),
  getAccountsSummary
);
router.get(
  '/accounts/fee-structures',
  authorize('super_admin', 'admin', 'accounts_admin', 'admission_admin'),
  getFeeStructures
);
router.post(
  '/accounts/fee-structures',
  authorize('super_admin', 'admin', 'accounts_admin'),
  createFeeStructure
);
router.get(
  '/accounts/ledgers',
  authorize('super_admin', 'admin', 'principal', 'management', 'accounts_admin', 'student', 'parent'),
  getFeeLedgers
);
router.post(
  '/accounts/ledgers',
  authorize('super_admin', 'admin', 'accounts_admin'),
  createFeeLedger
);
router.patch(
  '/accounts/ledgers/:id/concession',
  authorize('super_admin', 'admin', 'accounts_admin'),
  applyConcession
);
router.post(
  '/accounts/ledgers/:id/pay',
  authorize('super_admin', 'admin', 'accounts_admin'),
  recordManualPayment
);

export default router;
