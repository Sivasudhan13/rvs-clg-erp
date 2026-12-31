import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import {
  getStudyMaterials,
  createStudyMaterial,
  deleteStudyMaterial,
  getAssignments,
  createAssignment,
  submitAssignment,
  gradeAssignmentSubmission,
  getQuestions,
  createQuestion,
  deleteQuestion,
} from '../controllers/portalResource.controller.js';

const router = Router();

router.use(authenticate);

// Study materials (Notes & Faculty Video Links)
router.get('/study-materials', getStudyMaterials);
router.post(
  '/study-materials',
  authorize('super_admin', 'admin', 'hod', 'faculty'),
  createStudyMaterial
);
router.delete(
  '/study-materials/:id',
  authorize('super_admin', 'admin', 'hod', 'faculty'),
  deleteStudyMaterial
);

// Assignments
router.get('/assignments', getAssignments);
router.post(
  '/assignments',
  authorize('super_admin', 'admin', 'hod', 'faculty'),
  createAssignment
);
router.post(
  '/assignments/:id/submit',
  authorize('student'),
  submitAssignment
);
router.patch(
  '/assignments/:id/submissions/:subId/grade',
  authorize('super_admin', 'admin', 'hod', 'faculty'),
  gradeAssignmentSubmission
);

// Question Bank (IAT-1, IAT-2, Model, ESE)
router.get('/question-bank', getQuestions);
router.post(
  '/question-bank',
  authorize('super_admin', 'admin', 'hod', 'faculty', 'coe_admin'),
  createQuestion
);
router.delete(
  '/question-bank/:id',
  authorize('super_admin', 'admin', 'hod', 'faculty', 'coe_admin'),
  deleteQuestion
);

export default router;
