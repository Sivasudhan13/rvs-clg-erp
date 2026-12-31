/**
 * Student Controller
 * Phase 6 — full student lifecycle: create (with inline User), list/search,
 * update, promote, bulk promote, status toggle, attendance & results summaries.
 */
import Student from '../models/Student.js';
import User from '../models/User.js';
import Batch from '../models/Batch.js';
import Section from '../models/Section.js';
import Attendance from '../models/Attendance.js';
import MarkEntry from '../models/MarkEntry.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { generateStudentId } from '../utils/idGenerators.js';

/**
 * GET /api/students
 * Paginated list; search across studentId|rollNumber|admissionNumber and user name.
 */
export const getStudents = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, batch, section, status } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    const orClauses = [
      { studentId: regex },
      { rollNumber: regex },
      { admissionNumber: regex },
    ];
    // Name lives on User — resolve matching user ids and OR them in.
    const matchedUsers = await User.find({
      $or: [{ firstName: regex }, { lastName: regex }],
    }).select('_id');
    if (matchedUsers.length) {
      orClauses.push({ user: { $in: matchedUsers.map((u) => u._id) } });
    }
    filter.$or = orClauses;
  }
  if (batch) filter.batch = batch;
  if (section) filter.section = section;
  if (status) filter.status = status;

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('user', 'firstName lastName email profilePhoto gender dateOfBirth')
      .populate('section', 'name')
      .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Student.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(students, total, page, limit) });
});

/**
 * GET /api/students/:id
 */
export const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('user', 'firstName lastName email profilePhoto gender dateOfBirth')
    .populate('section', 'name')
    .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } });

  if (!student) throw ApiError.notFound('Student not found');
  res.status(200).json({ success: true, data: { student } });
});

/**
 * POST /api/students
 * Create a student. If userId is provided, reuse that user (must be role student);
 * otherwise create the User inline from req.body.user with role 'student'.
 * Auto-generates studentId (ST<yy><seq4>) when not supplied.
 */
export const createStudent = asyncHandler(async (req, res) => {
  const {
    userId,
    user,
    studentId,
    batch,
    rollNumber,
    admissionNumber,
    admissionDate,
    guardianName,
    guardianPhone,
    address,
    bloodGroup,
    section,
    status,
  } = req.body;

  // Resolve the user
  let resolvedUserId;
  if (userId) {
    const existingUser = await User.findById(userId);
    if (!existingUser) throw ApiError.notFound('User not found');
    if (existingUser.role !== 'student') {
      throw ApiError.badRequest('Provided user is not a student');
    }
    resolvedUserId = existingUser._id;
  } else if (user) {
    const emailExists = await User.findOne({ email: user.email });
    if (emailExists) throw ApiError.conflict('Email already in use');
    const createdUser = await User.create({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: user.password,
      gender: user.gender,
      department: user.department,
      prefix: user.prefix,
      role: 'student',
      userType: 'student',
    });
    resolvedUserId = createdUser._id;
  } else {
    throw ApiError.badRequest('Either userId or a user object is required');
  }

  // Validate referenced batch exists
  const batchDoc = await Batch.findById(batch);
  if (!batchDoc) throw ApiError.notFound('Batch not found');

  // Validate section if provided
  if (section) {
    const sectionDoc = await Section.findById(section);
    if (!sectionDoc) throw ApiError.notFound('Section not found');
  }

  // Uniqueness checks for a clean 409 before relying on the unique index
  const rollExists = await Student.findOne({ rollNumber });
  if (rollExists) throw ApiError.conflict('Roll number already in use');
  if (admissionNumber) {
    const admExists = await Student.findOne({ admissionNumber });
    if (admExists) throw ApiError.conflict('Admission number already in use');
  }

  const resolvedStudentId = studentId || (await generateStudentId());

  const student = await Student.create({
    studentId: resolvedStudentId,
    user: resolvedUserId,
    batch,
    rollNumber,
    admissionNumber,
    admissionDate,
    guardianName,
    guardianPhone,
    address,
    bloodGroup,
    section,
    status,
  });

  await AuditLog.create({
    action: 'CREATE_STUDENT',
    entity: 'Student',
    entityId: student._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { studentId: resolvedStudentId, batch, rollNumber },
  }).catch(() => {});

  const populated = await Student.findById(student._id)
    .populate('user', 'firstName lastName email profilePhoto gender dateOfBirth')
    .populate('section', 'name')
    .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } });

  res.status(201).json({ success: true, message: 'Student created', data: { student: populated } });
});

/**
 * PUT /api/students/:id
 * Update student fields. studentId is always stripped (immutable).
 */
export const updateStudent = asyncHandler(async (req, res) => {
  // Strip studentId so it can never be changed via this endpoint
  const { studentId, ...updateData } = req.body;

  const student = await Student.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true, runValidators: true }
  )
    .populate('user', 'firstName lastName email profilePhoto gender dateOfBirth')
    .populate('section', 'name')
    .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } });

  if (!student) throw ApiError.notFound('Student not found');

  await AuditLog.create({
    action: 'UPDATE_STUDENT',
    entity: 'Student',
    entityId: student._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: updateData,
  }).catch(() => {});

  res.status(200).json({ success: true, message: 'Student updated', data: { student } });
});

/**
 * POST /api/students/:id/promote
 * Promote a student to targetSemester (must be greater than current).
 */
export const promoteStudent = asyncHandler(async (req, res) => {
  const { targetSemester } = req.body;
  const student = await Student.findById(req.params.id);
  if (!student) throw ApiError.notFound('Student not found');

  const current = student.currentSemester ?? 1;
  if (targetSemester <= current) {
    throw ApiError.badRequest('Target semester must be greater than current semester');
  }

  student.currentSemester = targetSemester;
  await student.save();

  await AuditLog.create({
    action: 'PROMOTE_STUDENT',
    entity: 'Student',
    entityId: student._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { from: current, to: targetSemester },
  }).catch(() => {});

  res.status(200).json({ success: true, message: 'Student promoted', data: { student } });
});

/**
 * POST /api/students/bulk-promote
 * Promote many students at once. Returns succeeded/failed breakdown.
 */
export const bulkPromoteStudents = asyncHandler(async (req, res) => {
  const { studentIds, targetSemester } = req.body;

  const results = await Promise.allSettled(
    studentIds.map(async (id) => {
      const student = await Student.findById(id);
      if (!student) throw new Error('Student not found');
      const current = student.currentSemester ?? 1;
      if (targetSemester <= current) {
        throw new Error('Target semester must be greater than current semester');
      }
      student.currentSemester = targetSemester;
      await student.save();
      return { _id: student._id, studentId: student.studentId, to: targetSemester };
    })
  );

  const succeeded = [];
  const failed = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      succeeded.push(r.value);
    } else {
      failed.push({ _id: studentIds[i], reason: r.reason?.message || String(r.reason) });
    }
  });

  res.status(200).json({ success: true, data: { succeeded, failed } });
});

/**
 * PATCH /api/students/:id/status
 * Toggle status between 'active' and 'inactive'.
 */
export const toggleStudentStatus = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw ApiError.notFound('Student not found');

  student.status = student.status === 'active' ? 'inactive' : 'active';
  await student.save();

  await AuditLog.create({
    action: 'TOGGLE_STUDENT_STATUS',
    entity: 'Student',
    entityId: student._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { status: student.status },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Student ${student.status === 'active' ? 'activated' : 'deactivated'} successfully`,
    data: { student },
  });
});

/**
 * GET /api/students/:id/attendance
 * Per-course attendance summary for a student (present/absent/total/percentage).
 */
export const getStudentAttendanceSummary = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw ApiError.notFound('Student not found');

  const records = await Attendance.find({ batch: student.batch }).populate('course', 'code name');

  const courseMap = new Map();
  for (const att of records) {
    const rec = att.records.find((r) => r.student.toString() === student._id.toString());
    if (!rec) continue;
    const courseId = att.course?._id?.toString() || att.course?.toString();
    if (!courseId) continue;
    if (!courseMap.has(courseId)) {
      courseMap.set(courseId, { course: att.course, present: 0, absent: 0 });
    }
    const entry = courseMap.get(courseId);
    if (rec.status === 'present') entry.present += 1;
    else if (rec.status === 'absent') entry.absent += 1;
    // 'late' and 'excused' are intentionally excluded from this summary
  }

  const courses = Array.from(courseMap.values()).map((c) => {
    const total = c.present + c.absent;
    return {
      course: c.course,
      present: c.present,
      absent: c.absent,
      total,
      percentage: total ? Math.round((c.present / total) * 1000) / 10 : 0,
    };
  });

  res.status(200).json({ success: true, data: { courses } });
});

/**
 * GET /api/students/:id/results
 * Mark entries for a student with computed percentage, grouped by assessment.
 */
export const getStudentResults = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw ApiError.notFound('Student not found');

  const entries = await MarkEntry.find({ student: req.params.id }).populate({
    path: 'assessment',
    select: 'name maxMarks type course',
    populate: { path: 'course', select: 'code name' },
  });

  const results = entries.map((e) => {
    const max = e.assessment?.maxMarks || 0;
    return {
      assessment: e.assessment,
      marksObtained: e.marksObtained,
      maxMarks: max,
      percentage: max > 0 ? Math.round((e.marksObtained / max) * 1000) / 10 : 0,
      isAbsent: e.isAbsent,
      remarks: e.remarks,
    };
  });

  res.status(200).json({ success: true, data: { results } });
});
