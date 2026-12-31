import Classroom from '../models/Classroom.js';
import AttendanceRevision from '../models/AttendanceRevision.js';
import Batch from '../models/Batch.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Attendance from '../models/Attendance.js';
import Assessment from '../models/Assessment.js';
import MarkEntry from '../models/MarkEntry.js';
import LessonPlan from '../models/LessonPlan.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Halls / Classrooms ───────────────────────────────────────────

export const getHalls = asyncHandler(async (_req, res) => {
  const halls = await Classroom.find().sort({ name: 1 });
  res.status(200).json({ success: true, data: { halls } });
});

export const createHall = asyncHandler(async (req, res) => {
  const { name, building, floor, capacity, type } = req.body;
  if (!name) throw ApiError.badRequest('Hall name is required');
  const hall = await Classroom.create({
    name,
    building,
    floor,
    capacity: capacity ? Number(capacity) : 60,
    type: type || 'classroom',
  });
  res.status(201).json({ success: true, message: 'Hall created', data: { hall } });
});

export const updateHall = asyncHandler(async (req, res) => {
  const hall = await Classroom.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
  if (!hall) throw ApiError.notFound('Hall not found');
  res.status(200).json({ success: true, message: 'Hall updated', data: { hall } });
});

// ─── Attendance Unlock / Revision Requests ────────────────────────

export const getAttendanceRevisions = asyncHandler(async (_req, res) => {
  const revisions = await AttendanceRevision.find()
    .populate({
      path: 'attendance',
      populate: [
        { path: 'course', select: 'code name' },
        { path: 'batch', select: 'name' },
      ],
    })
    .populate('revisedBy', 'firstName lastName role')
    .populate('reviewedBy', 'firstName lastName role')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { revisions } });
});

export const createAttendanceRevision = asyncHandler(async (req, res) => {
  const { attendanceId, reason } = req.body;
  if (!attendanceId || !reason) {
    throw ApiError.badRequest('Attendance ID and reason are required');
  }
  const revision = await AttendanceRevision.create({
    attendance: attendanceId,
    revisedBy: req.user._id,
    reason,
    status: 'pending',
  });
  res.status(201).json({ success: true, message: 'Unlock request submitted', data: { revision } });
});

export const reviewAttendanceRevision = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    throw ApiError.badRequest('Status must be approved or rejected');
  }
  const revision = await AttendanceRevision.findById(req.params.id);
  if (!revision) throw ApiError.notFound('Revision request not found');

  revision.status = status;
  revision.reviewedBy = req.user._id;
  await revision.save();

  if (status === 'approved' && revision.attendance) {
    await Attendance.findByIdAndUpdate(revision.attendance, { isFinalized: false });
  }

  res.status(200).json({ success: true, message: `Request ${status}`, data: { revision } });
});

// ─── Student Promotion ────────────────────────────────────────────

export const promoteBatchStudents = asyncHandler(async (req, res) => {
  const { batchId, targetSemester } = req.body;
  if (!batchId) throw ApiError.badRequest('Batch ID is required');
  const batch = await Batch.findById(batchId);
  if (!batch) throw ApiError.notFound('Batch not found');

  const nextSem = targetSemester ? Number(targetSemester) : Number(batch.currentSemester || 1) + 1;
  if (nextSem > 8) {
    await Student.updateMany({ batch: batchId, status: 'active' }, { status: 'graduated' });
  } else {
    batch.currentSemester = nextSem;
    await batch.save();
  }

  res.status(200).json({
    success: true,
    message: nextSem > 8 ? 'Batch students marked graduated' : `Batch promoted to Semester ${nextSem}`,
    data: { batch },
  });
});

// ─── Assign Class Advisor / Tutor / Coordinator to Batch ──────────

export const assignBatchRoles = asyncHandler(async (req, res) => {
  const { classAdvisor, tutors, coordinators } = req.body;
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw ApiError.notFound('Batch not found');

  if (classAdvisor !== undefined) batch.classAdvisor = classAdvisor || undefined;
  if (Array.isArray(tutors)) batch.tutors = tutors;
  if (Array.isArray(coordinators)) batch.coordinators = coordinators;

  await batch.save();
  const populated = await Batch.findById(batch._id)
    .populate({ path: 'classAdvisor', populate: { path: 'user', select: 'firstName lastName' } })
    .populate({ path: 'tutors', populate: { path: 'user', select: 'firstName lastName' } })
    .populate({ path: 'coordinators.faculty', populate: { path: 'user', select: 'firstName lastName' } });

  res.status(200).json({
    success: true,
    message: 'Batch Class Advisor / Tutor / Coordinator updated',
    data: { batch: populated },
  });
});

// ─── Reports Summary ──────────────────────────────────────────────

export const getReportsSummary = asyncHandler(async (_req, res) => {
  const [
    students,
    faculty,
    departments,
    courses,
    batches,
    attendanceSessions,
    assessments,
    markEntries,
    lessonPlans,
  ] = await Promise.all([
    Student.countDocuments(),
    Faculty.countDocuments(),
    Department.countDocuments(),
    Course.countDocuments(),
    Batch.countDocuments(),
    Attendance.countDocuments(),
    Assessment.countDocuments(),
    MarkEntry.countDocuments(),
    LessonPlan.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      students,
      faculty,
      departments,
      courses,
      batches,
      attendanceSessions,
      assessments,
      markEntries,
      lessonPlans,
    },
  });
});
