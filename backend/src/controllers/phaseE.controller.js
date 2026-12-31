import OutcomeMapping from '../models/OutcomeMapping.js';
import AccreditationRecord from '../models/AccreditationRecord.js';
import MarkEntry from '../models/MarkEntry.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Publication from '../models/Publication.js';
import PlacementDrive from '../models/PlacementDrive.js';
import StudentActivityRecord from '../models/StudentActivityRecord.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── OBE (CO-PO-PSO Mapping & Attainment) ─────────────────────────

export const getOutcomeMappings = asyncHandler(async (_req, res) => {
  const mappings = await OutcomeMapping.find()
    .populate('course', 'code name credits')
    .populate('batch', 'name')
    .populate('createdBy', 'firstName lastName')
    .sort({ updatedAt: -1 });

  res.status(200).json({ success: true, data: { mappings } });
});

export const saveOutcomeMapping = asyncHandler(async (req, res) => {
  const { course, batch, semester, courseOutcomes, gapIdentified, correctiveAction } = req.body;
  if (!course || !Array.isArray(courseOutcomes) || courseOutcomes.length === 0) {
    throw ApiError.badRequest('Course and at least one Course Outcome are required');
  }

  // Pull real MarkEntry records for this course to compute live Direct Attainment
  const marks = await MarkEntry.find({ course });
  let liveDirectAvg = 0;
  if (marks.length > 0) {
    const pctSum = marks.reduce((sum, m) => {
      const pct = m.maxMarks > 0 ? (m.marksObtained / m.maxMarks) * 100 : 0;
      return sum + pct;
    }, 0);
    liveDirectAvg = Number((pctSum / marks.length).toFixed(2));
  }

  const computedCOs = courseOutcomes.map((co) => {
    const direct = co.directAttainment > 0 ? Number(co.directAttainment) : liveDirectAvg || 72;
    const indirect = Number(co.indirectAttainment || 80);
    const overall = Number((0.8 * direct + 0.2 * indirect).toFixed(2));
    return {
      ...co,
      directAttainment: direct,
      indirectAttainment: indirect,
      overallAttainment: overall,
    };
  });

  const mapping = await OutcomeMapping.create({
    course,
    batch: batch || undefined,
    semester: semester ? Number(semester) : 3,
    courseOutcomes: computedCOs,
    gapIdentified,
    correctiveAction,
    createdBy: req.user._id,
  });

  const populated = await OutcomeMapping.findById(mapping._id)
    .populate('course', 'code name')
    .populate('batch', 'name');

  res.status(201).json({
    success: true,
    message: 'OBE CO-PO-PSO mapping & attainment saved',
    data: { mapping: populated },
  });
});

// ─── NAAC / NBA / NIRF / IQAC Live Metrics & Evidence ─────────────

export const getLiveAccreditationMetrics = asyncHandler(async (_req, res) => {
  const [
    students,
    faculty,
    departments,
    courses,
    publications,
    drives,
    achievements,
  ] = await Promise.all([
    Student.countDocuments({ status: 'active' }),
    Faculty.countDocuments(),
    Department.countDocuments(),
    Course.countDocuments(),
    Publication.countDocuments(),
    PlacementDrive.find().select('applicants'),
    StudentActivityRecord.countDocuments({ category: 'Achievement', status: 'approved' }),
  ]);

  let placedStudents = 0;
  for (const d of drives) {
    placedStudents += (d.applicants || []).filter((a) => a.roundStatus === 'selected').length;
  }

  const facultyStudentRatio = faculty > 0 ? `1 : ${Math.round(students / faculty)}` : 'N/A';

  res.status(200).json({
    success: true,
    data: {
      students,
      faculty,
      departments,
      courses,
      publications,
      placedStudents,
      achievements,
      facultyStudentRatio,
    },
  });
});

export const getAccreditationRecords = asyncHandler(async (req, res) => {
  const { framework } = req.query;
  const filter = {};
  if (framework) filter.framework = framework;

  const records = await AccreditationRecord.find(filter)
    .populate('department', 'name code')
    .populate('submittedBy', 'firstName lastName role')
    .populate('verifiedBy', 'firstName lastName role')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: { records } });
});

export const createAccreditationRecord = asyncHandler(async (req, res) => {
  const { framework, criterionCode, metricTitle } = req.body;
  if (!framework || !criterionCode || !metricTitle) {
    throw ApiError.badRequest('Framework, criterion code, and metric title are required');
  }

  const record = await AccreditationRecord.create({
    ...req.body,
    submittedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `${framework} record saved`,
    data: { record },
  });
});

export const verifyAccreditationRecord = asyncHandler(async (req, res) => {
  const record = await AccreditationRecord.findByIdAndUpdate(
    req.params.id,
    { status: 'verified', verifiedBy: req.user._id },
    { new: true }
  );
  if (!record) throw ApiError.notFound('Accreditation record not found');

  await AuditLog.create({
    action: 'VERIFY_ACCREDITATION',
    entity: 'AccreditationRecord',
    entityId: record._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { framework: record.framework, criterionCode: record.criterionCode },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Accreditation record verified by IQAC / Admin',
    data: { record },
  });
});
