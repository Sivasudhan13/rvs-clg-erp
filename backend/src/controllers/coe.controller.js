import HallBooking from '../models/HallBooking.js';
import ExamGradingRule from '../models/ExamGradingRule.js';
import SemesterResult from '../models/SemesterResult.js';
import Course from '../models/Course.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Hall & Seminar Hall Booking (Clash-Free) ─────────────────────

export const getHallBookings = asyncHandler(async (_req, res) => {
  const bookings = await HallBooking.find()
    .populate('hall', 'name building type capacity')
    .populate('department', 'name code')
    .populate('bookedBy', 'firstName lastName role')
    .sort({ date: 1, startTime: 1 });

  res.status(200).json({ success: true, data: { bookings } });
});

export const createHallBooking = asyncHandler(async (req, res) => {
  const { hall, title, purpose, date, startTime, endTime, department, notes } = req.body;
  if (!hall || !title || !date || !startTime || !endTime) {
    throw ApiError.badRequest('Hall, title, date, startTime, and endTime are required');
  }
  if (startTime >= endTime) {
    throw ApiError.badRequest('End time must be after start time');
  }

  const targetDate = new Date(date);
  const dayStart = new Date(targetDate.setHours(0, 0, 0, 0));
  const dayEnd = new Date(targetDate.setHours(23, 59, 59, 999));

  // Check overlapping confirmed bookings in the same hall on the same date
  const existing = await HallBooking.find({
    hall,
    status: 'confirmed',
    date: { $gte: dayStart, $lte: dayEnd },
  });

  const clash = existing.find((b) => startTime < b.endTime && endTime > b.startTime);
  if (clash) {
    throw ApiError.conflict(
      `Hall clash detected! Already booked for "${clash.title}" (${clash.startTime}–${clash.endTime}).`
    );
  }

  const booking = await HallBooking.create({
    hall,
    title,
    purpose: purpose || 'Seminar / Workshop',
    date: dayStart,
    startTime,
    endTime,
    department: department || undefined,
    notes,
    bookedBy: req.user._id,
  });

  const populated = await HallBooking.findById(booking._id)
    .populate('hall', 'name building type capacity')
    .populate('department', 'name code')
    .populate('bookedBy', 'firstName lastName role');

  res.status(201).json({
    success: true,
    message: 'Hall booked successfully',
    data: { booking: populated },
  });
});

export const cancelHallBooking = asyncHandler(async (req, res) => {
  const booking = await HallBooking.findByIdAndUpdate(
    req.params.id,
    { status: 'cancelled' },
    { new: true }
  );
  if (!booking) throw ApiError.notFound('Booking not found');
  res.status(200).json({ success: true, message: 'Booking cancelled', data: { booking } });
});

// ─── Configurable Grading & Credit Rules ──────────────────────────

export const getGradingRules = asyncHandler(async (_req, res) => {
  const rules = await ExamGradingRule.find()
    .populate('regulation', 'name year')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { rules } });
});

export const createGradingRule = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw ApiError.badRequest('Grading rule name is required');
  const rule = await ExamGradingRule.create({
    ...req.body,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: 'Grading rule created', data: { rule } });
});

// ─── Semester Result Processor (SGPA / CGPA) & Publish ────────────

export const getSemesterResults = asyncHandler(async (req, res) => {
  const { batch, semester } = req.query;
  const filter = {};
  if (batch) filter.batch = batch;
  if (semester) filter.semester = Number(semester);

  if (req.user.role === 'student') {
    const stu = await Student.findOne({ user: req.user._id });
    if (!stu) return res.status(200).json({ success: true, data: { results: [] } });
    filter.student = stu._id;
    filter.isPublished = true;
  } else if (req.user.role === 'parent') {
    const par = await Parent.findOne({ user: req.user._id });
    if (!par || !par.students?.length) {
      return res.status(200).json({ success: true, data: { results: [] } });
    }
    filter.student = { $in: par.students };
    filter.isPublished = true;
  }

  const results = await SemesterResult.find(filter)
    .populate({
      path: 'student',
      select: 'studentId rollNumber',
      populate: { path: 'user', select: 'firstName lastName email' },
    })
    .populate('batch', 'name')
    .populate('subjects.course', 'code name credits')
    .sort({ semester: -1, createdAt: -1 });

  res.status(200).json({ success: true, data: { results } });
});

export const processStudentResult = asyncHandler(async (req, res) => {
  const { studentId, batchId, semester, gradingRuleId, subjects } = req.body;
  if (!studentId || !batchId || !semester || !Array.isArray(subjects) || subjects.length === 0) {
    throw ApiError.badRequest('Student, batch, semester, and subjects are required');
  }

  let rule = gradingRuleId ? await ExamGradingRule.findById(gradingRuleId) : null;
  if (!rule) {
    rule = await ExamGradingRule.findOne({ isActive: true }).sort({ createdAt: -1 });
  }
  const slabs = rule?.gradeSlabs || [
    { grade: 'O', minScore: 91, maxScore: 100, gradePoint: 10, isPass: true },
    { grade: 'A+', minScore: 81, maxScore: 90, gradePoint: 9, isPass: true },
    { grade: 'A', minScore: 71, maxScore: 80, gradePoint: 8, isPass: true },
    { grade: 'B+', minScore: 61, maxScore: 70, gradePoint: 7, isPass: true },
    { grade: 'B', minScore: 56, maxScore: 60, gradePoint: 6, isPass: true },
    { grade: 'C', minScore: 50, maxScore: 55, gradePoint: 5, isPass: true },
    { grade: 'RA', minScore: 0, maxScore: 49, gradePoint: 0, isPass: false },
  ];

  const processedSubjects = [];
  let totalCredits = 0;
  let earnedCredits = 0;
  let weightedPoints = 0;
  let arrearCount = 0;

  for (const s of subjects) {
    const courseDoc = await Course.findById(s.courseId);
    const credits = Number(s.credits || courseDoc?.credits || 3);
    const internal = Number(s.internalMarks || 0);
    const external = Number(s.externalMarks || 0);
    const total = Math.min(100, internal + external);

    const matched =
      slabs.find((sl) => total >= sl.minScore && total <= sl.maxScore) ||
      slabs[slabs.length - 1];

    totalCredits += credits;
    if (matched.isPass) {
      earnedCredits += credits;
      weightedPoints += credits * matched.gradePoint;
    } else {
      arrearCount += 1;
    }

    processedSubjects.push({
      course: s.courseId,
      credits,
      internalMarks: internal,
      externalMarks: external,
      totalMarks: total,
      grade: matched.grade,
      gradePoint: matched.gradePoint,
      isPass: matched.isPass,
    });
  }

  const sgpa = totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;

  const result = await SemesterResult.findOneAndUpdate(
    { student: studentId, batch: batchId, semester: Number(semester) },
    {
      student: studentId,
      batch: batchId,
      semester: Number(semester),
      gradingRule: rule?._id,
      subjects: processedSubjects,
      totalCredits,
      earnedCredits,
      sgpa,
      arrearCount,
    },
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    message: `Result processed (SGPA: ${sgpa}, Arrears: ${arrearCount})`,
    data: { result },
  });
});

export const publishSemesterResult = asyncHandler(async (req, res) => {
  const result = await SemesterResult.findByIdAndUpdate(
    req.params.id,
    {
      isPublished: true,
      publishedAt: new Date(),
      publishedBy: req.user._id,
    },
    { new: true }
  );
  if (!result) throw ApiError.notFound('Result not found');

  await AuditLog.create({
    action: 'PUBLISH_RESULT',
    entity: 'SemesterResult',
    entityId: result._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { sgpa: result.sgpa, arrearCount: result.arrearCount },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Semester result published to Student & Parent Portals',
    data: { result },
  });
});
