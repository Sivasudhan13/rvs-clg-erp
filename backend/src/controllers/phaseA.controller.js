import CourseFile from '../models/CourseFile.js';
import AcademicDeadline from '../models/AcademicDeadline.js';
import MentoringRecord from '../models/MentoringRecord.js';
import StudentActivityRecord from '../models/StudentActivityRecord.js';
import Student from '../models/Student.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Course Files & Syllabus Coverage ─────────────────────────────

export const getCourseFiles = asyncHandler(async (_req, res) => {
  const files = await CourseFile.find()
    .populate('course', 'code name')
    .populate('batch', 'name')
    .populate({ path: 'faculty', populate: { path: 'user', select: 'firstName lastName' } })
    .populate('verifiedBy', 'firstName lastName role')
    .sort({ updatedAt: -1 });
  res.status(200).json({ success: true, data: { courseFiles: files } });
});

export const createCourseFile = asyncHandler(async (req, res) => {
  const { course, batch, faculty, semester } = req.body;
  if (!course || !batch || !faculty || !semester) {
    throw ApiError.badRequest('Course, batch, faculty, and semester are required');
  }
  const file = await CourseFile.create(req.body);
  res.status(201).json({ success: true, message: 'Course file created', data: { courseFile: file } });
});

export const updateCourseFile = asyncHandler(async (req, res) => {
  const file = await CourseFile.findById(req.params.id);
  if (!file) throw ApiError.notFound('Course file not found');

  Object.assign(file, req.body);
  if (req.body.status === 'verified') {
    file.verifiedBy = req.user._id;
  }
  await file.save();

  res.status(200).json({ success: true, message: 'Course file updated', data: { courseFile: file } });
});

// ─── Deadline-Based Data Locking ──────────────────────────────────

export const getDeadlines = asyncHandler(async (_req, res) => {
  const deadlines = await AcademicDeadline.find()
    .populate('batch', 'name')
    .populate('createdBy', 'firstName lastName')
    .sort({ lockDate: 1 });
  res.status(200).json({ success: true, data: { deadlines } });
});

export const createDeadline = asyncHandler(async (req, res) => {
  const { module, title, lockDate } = req.body;
  if (!module || !title || !lockDate) {
    throw ApiError.badRequest('Module, title, and lock date are required');
  }
  const deadline = await AcademicDeadline.create({
    ...req.body,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: 'Deadline configured', data: { deadline } });
});

export const toggleDeadlineLock = asyncHandler(async (req, res) => {
  const deadline = await AcademicDeadline.findById(req.params.id);
  if (!deadline) throw ApiError.notFound('Deadline not found');
  deadline.isLocked = !deadline.isLocked;
  await deadline.save();

  await AuditLog.create({
    action: deadline.isLocked ? 'LOCK_MODULE' : 'UNLOCK_MODULE',
    entity: 'AcademicDeadline',
    entityId: deadline._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { module: deadline.module, isLocked: deadline.isLocked },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: deadline.isLocked ? 'Module locked' : 'Module unlocked',
    data: { deadline },
  });
});

// ─── Student Mentoring & Confidential Counselling ─────────────────

export const getMentoringRecords = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') {
    const stu = await Student.findOne({ user: req.user._id }).select('_id');
    if (!stu) return res.status(200).json({ success: true, data: { records: [] } });
    filter.student = stu._id;
  }

  const raw = await MentoringRecord.find(filter)
    .populate({
      path: 'student',
      select: 'rollNumber batch',
      populate: { path: 'user', select: 'firstName lastName' },
    })
    .populate('mentor', 'firstName lastName role')
    .sort({ mentoringDate: -1 });

  // Strip confidentialNotes unless viewer is the assigned mentor, super_admin, or principal
  const records = raw.map((doc) => {
    const obj = doc.toObject();
    const isMentor = obj.mentor?._id?.toString() === req.user._id.toString();
    const isTopAuth = ['super_admin', 'principal'].includes(req.user.role);
    if (!isMentor && !isTopAuth) {
      delete obj.confidentialNotes;
    }
    return obj;
  });

  res.status(200).json({ success: true, data: { records } });
});

export const createMentoringRecord = asyncHandler(async (req, res) => {
  const { student } = req.body;
  if (!student) throw ApiError.badRequest('Student is required');

  const record = await MentoringRecord.create({
    ...req.body,
    mentor: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Mentoring record saved', data: { record } });
});

// ─── Achievements, Internships, Discipline & Class Committee ──────

export const getStudentActivities = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {};
  if (category) filter.category = category;

  if (req.user.role === 'student') {
    const stu = await Student.findOne({ user: req.user._id }).select('_id');
    if (!stu) return res.status(200).json({ success: true, data: { activities: [] } });
    filter.student = stu._id;
  }

  const activities = await StudentActivityRecord.find(filter)
    .populate({
      path: 'student',
      select: 'rollNumber',
      populate: { path: 'user', select: 'firstName lastName' },
    })
    .populate('batch', 'name')
    .populate('recordedBy', 'firstName lastName role')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: { activities } });
});

export const createStudentActivity = asyncHandler(async (req, res) => {
  const { category, title } = req.body;
  if (!category || !title) {
    throw ApiError.badRequest('Category and title are required');
  }

  let studentId = req.body.student;
  if (req.user.role === 'student') {
    if (!['Achievement', 'Internship'].includes(category)) {
      throw ApiError.forbidden('Students can only submit Achievements or Internships');
    }
    const stu = await Student.findOne({ user: req.user._id }).select('_id');
    if (!stu) throw ApiError.badRequest('Student profile not found');
    studentId = stu._id;
  }

  const activity = await StudentActivityRecord.create({
    ...req.body,
    student: studentId || undefined,
    recordedBy: req.user._id,
    status: req.user.role === 'student' ? 'pending' : req.body.status || 'approved',
  });

  res.status(201).json({ success: true, message: 'Activity record saved', data: { activity } });
});

export const reviewStudentActivity = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'completed'].includes(status)) {
    throw ApiError.badRequest('Invalid status');
  }
  const activity = await StudentActivityRecord.findByIdAndUpdate(
    req.params.id,
    { status, approvedBy: req.user._id },
    { new: true }
  );
  if (!activity) throw ApiError.notFound('Activity record not found');
  res.status(200).json({ success: true, message: `Activity marked ${status}`, data: { activity } });
});
