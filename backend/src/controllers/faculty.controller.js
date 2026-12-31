/**
 * Faculty Controller
 * Phase 6 — faculty lifecycle (create with inline User), list/search, update,
 * faculty dashboard, timetable, attendance & lesson-plan summaries, publications.
 */
import Faculty from '../models/Faculty.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Timetable from '../models/Timetable.js';
import Attendance from '../models/Attendance.js';
import LessonPlan from '../models/LessonPlan.js';
import Assessment from '../models/Assessment.js';
import MarkEntry from '../models/MarkEntry.js';
import Publication from '../models/Publication.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { generateEmployeeId } from '../utils/idGenerators.js';

/**
 * GET /api/faculty
 * Paginated list; search across facultyId|specialization and user name.
 */
export const getFaculty = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    const orClauses = [{ facultyId: regex }, { specialization: regex }];
    const matchedUsers = await User.find({
      $or: [{ firstName: regex }, { lastName: regex }],
    }).select('_id');
    if (matchedUsers.length) {
      orClauses.push({ user: { $in: matchedUsers.map((u) => u._id) } });
    }
    filter.$or = orClauses;
  }
  if (department) filter.department = department;

  const [faculty, total] = await Promise.all([
    Faculty.find(filter)
      .populate('user', 'firstName lastName email profilePhoto designation')
      .populate('department', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Faculty.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(faculty, total, page, limit) });
});

/**
 * GET /api/faculty/:id
 */
export const getFacultyById = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id)
    .populate('user', 'firstName lastName email profilePhoto designation joiningDate')
    .populate('department', 'name code');

  if (!faculty) throw ApiError.notFound('Faculty not found');

  const publicationCount = await Publication.countDocuments({ faculty: faculty._id });
  res.status(200).json({ success: true, data: { faculty, publicationCount } });
});

/**
 * POST /api/faculty
 * Create a faculty. If userId is provided, reuse that user (must be role faculty);
 * otherwise create the User inline with role 'faculty' and an auto-generated
 * EMP<seq4> employeeId which is reused as the facultyId.
 */
export const createFaculty = asyncHandler(async (req, res) => {
  const { userId, user, department, specialization, qualifications, experience, isClassAdvisor, employeeId } = req.body;

  let resolvedUserId;
  let facultyId;

  if (userId) {
    const existingUser = await User.findById(userId);
    if (!existingUser) throw ApiError.notFound('User not found');
    if (existingUser.role !== 'faculty') {
      throw ApiError.badRequest('Provided user is not a faculty member');
    }
    resolvedUserId = existingUser._id;
    facultyId = employeeId || existingUser.employeeId || (await generateEmployeeId());
  } else if (user) {
    const emailExists = await User.findOne({ email: user.email });
    if (emailExists) throw ApiError.conflict('Email already in use');
    facultyId = employeeId || (await generateEmployeeId());
    const createdUser = await User.create({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: user.password,
      gender: user.gender,
      department: user.department || department,
      prefix: user.prefix,
      designation: user.designation,
      joiningDate: user.joiningDate,
      role: 'faculty',
      userType: 'faculty',
      employeeId: facultyId,
    });
    resolvedUserId = createdUser._id;
  } else {
    throw ApiError.badRequest('Either userId or a user object is required');
  }

  // Validate referenced department exists
  const dept = await Department.findById(department);
  if (!dept) throw ApiError.notFound('Department not found');

  // Prevent duplicate faculty (same user or facultyId)
  const facExists = await Faculty.findOne({ $or: [{ facultyId }, { user: resolvedUserId }] });
  if (facExists) throw ApiError.conflict('Faculty already exists for this user or facultyId');

  const faculty = await Faculty.create({
    facultyId,
    user: resolvedUserId,
    department,
    specialization,
    qualifications,
    experience,
    isClassAdvisor,
  });

  await AuditLog.create({
    action: 'CREATE_FACULTY',
    entity: 'Faculty',
    entityId: faculty._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { facultyId, department },
  }).catch(() => {});

  const populated = await Faculty.findById(faculty._id)
    .populate('user', 'firstName lastName email profilePhoto designation')
    .populate('department', 'name code');

  res.status(201).json({ success: true, message: 'Faculty created', data: { faculty: populated } });
});

/**
 * PUT /api/faculty/:id
 */
export const updateFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  )
    .populate('user', 'firstName lastName email profilePhoto designation')
    .populate('department', 'name code');

  if (!faculty) throw ApiError.notFound('Faculty not found');

  await AuditLog.create({
    action: 'UPDATE_FACULTY',
    entity: 'Faculty',
    entityId: faculty._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({ success: true, message: 'Faculty updated', data: { faculty } });
});

/**
 * GET /api/faculty/dashboard
 * Resolves the logged-in faculty and returns profile + summary stats.
 */
export const getFacultyDashboard = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findOne({ user: req.user._id })
    .populate('user', 'firstName lastName email profilePhoto designation')
    .populate('department', 'name code');

  if (!faculty) throw ApiError.notFound('Faculty profile not found');

  const [timetableCourses, articlesCount, booksCount, totalPublications] = await Promise.all([
    Timetable.find({ faculty: faculty._id }).distinct('course'),
    Publication.countDocuments({ faculty: faculty._id, publicationType: 'article' }),
    Publication.countDocuments({ faculty: faculty._id, publicationType: 'book' }),
    Publication.countDocuments({ faculty: faculty._id }),
  ]);

  // Average result percentage across this faculty's assessments
  const assessments = await Assessment.find({ faculty: faculty._id }).select('_id maxMarks');
  let avgResultPercentage = 0;
  if (assessments.length) {
    const markEntries = await MarkEntry.find({
      assessment: { $in: assessments.map((a) => a._id) },
    });
    const pcts = [];
    for (const me of markEntries) {
      const a = assessments.find((x) => x._id.toString() === me.assessment.toString());
      const max = a?.maxMarks || 0;
      if (max > 0 && !me.isAbsent) pcts.push((me.marksObtained / max) * 100);
    }
    avgResultPercentage = pcts.length
      ? Math.round((pcts.reduce((s, p) => s + p, 0) / pcts.length) * 10) / 10
      : 0;
  }

  res.status(200).json({
    success: true,
    data: {
      profile: faculty,
      stats: {
        currentCourses: timetableCourses.length,
        avgResultPercentage,
        publications: {
          articles: articlesCount,
          books: booksCount,
          total: totalPublications,
        },
      },
    },
  });
});

/**
 * GET /api/faculty/timetable?date=
 * Timetable entries for the logged-in faculty for a given day (defaults to today).
 */
export const getFacultyTimetable = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findOne({ user: req.user._id });
  if (!faculty) throw ApiError.notFound('Faculty profile not found');

  const { date } = req.query;
  const target = date ? new Date(date) : new Date();
  const dayOfWeek = target.toLocaleDateString('en-US', { weekday: 'long' });

  const entries = await Timetable.find({ faculty: faculty._id, day: dayOfWeek, isActive: true })
    .populate('course', 'code name')
    .populate('batch', 'name')
    .sort({ period: 1 });

  res.status(200).json({ success: true, data: entries });
});

/**
 * GET /api/faculty/attendance-summary
 * Per-course attendance summary (totalScheduled/marked/missing) for the logged-in faculty.
 */
export const getFacultyAttendanceSummary = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findOne({ user: req.user._id });
  if (!faculty) throw ApiError.notFound('Faculty profile not found');

  const records = await Attendance.find({ faculty: faculty._id }).populate('course', 'code name');

  const courseMap = new Map();
  for (const r of records) {
    const courseId = r.course?._id?.toString();
    if (!courseId) continue;
    if (!courseMap.has(courseId)) {
      courseMap.set(courseId, { course: r.course, totalScheduled: 0, marked: 0, missing: 0 });
    }
    const entry = courseMap.get(courseId);
    entry.totalScheduled += 1;
    if (r.isFinalized) entry.marked += 1;
    else entry.missing += 1;
  }

  const summary = Array.from(courseMap.values());
  res.status(200).json({ success: true, data: summary });
});

/**
 * GET /api/faculty/lesson-plan-summary
 * Per-batch lesson-plan progress summary for the logged-in faculty.
 */
export const getFacultyLessonPlanSummary = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findOne({ user: req.user._id });
  if (!faculty) throw ApiError.notFound('Faculty profile not found');

  const plans = await LessonPlan.find({ faculty: faculty._id }).populate('batch', 'name');

  const batchMap = new Map();
  for (const p of plans) {
    const batchId = p.batch?._id?.toString();
    if (!batchId) continue;
    if (!batchMap.has(batchId)) {
      batchMap.set(batchId, { batch: p.batch, totalTopics: 0, completed: 0, pending: 0 });
    }
    const entry = batchMap.get(batchId);
    for (const t of p.topics) {
      entry.totalTopics += 1;
      if (t.status === 'completed') entry.completed += 1;
      else entry.pending += 1;
    }
  }

  const summary = Array.from(batchMap.values()).map((b) => ({
    ...b,
    percentage: b.totalTopics ? Math.round((b.completed / b.totalTopics) * 1000) / 10 : 0,
  }));

  res.status(200).json({ success: true, data: summary });
});

// ─── Publications ────────────────────────────────────────────────────────────

/**
 * GET /api/faculty/:id/publications
 */
export const getFacultyPublications = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id);
  if (!faculty) throw ApiError.notFound('Faculty not found');

  const publications = await Publication.find({ faculty: req.params.id }).sort({
    publicationDate: -1,
  });

  res.status(200).json({ success: true, data: publications });
});

/**
 * POST /api/faculty/:id/publications
 */
export const createPublication = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id);
  if (!faculty) throw ApiError.notFound('Faculty not found');

  const publication = await Publication.create({ faculty: req.params.id, ...req.body });

  await AuditLog.create({
    action: 'CREATE_PUBLICATION',
    entity: 'Publication',
    entityId: publication._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(201).json({ success: true, message: 'Publication created', data: { publication } });
});

/**
 * PUT /api/faculty/:id/publications/:pubId
 */
export const updatePublication = asyncHandler(async (req, res) => {
  const publication = await Publication.findOneAndUpdate(
    { _id: req.params.pubId, faculty: req.params.id },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!publication) throw ApiError.notFound('Publication not found');

  await AuditLog.create({
    action: 'UPDATE_PUBLICATION',
    entity: 'Publication',
    entityId: publication._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({ success: true, message: 'Publication updated', data: { publication } });
});

/**
 * DELETE /api/faculty/:id/publications/:pubId
 */
export const deletePublication = asyncHandler(async (req, res) => {
  const publication = await Publication.findOneAndDelete({
    _id: req.params.pubId,
    faculty: req.params.id,
  });

  if (!publication) throw ApiError.notFound('Publication not found');

  await AuditLog.create({
    action: 'DELETE_PUBLICATION',
    entity: 'Publication',
    entityId: publication._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
  }).catch(() => {});

  res.status(200).json({ success: true, message: 'Publication deleted' });
});
