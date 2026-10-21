import Course from '../models/Course.js';
import Department from '../models/Department.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/courses
 */
export const getCourses = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, type, isActive } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ code: regex }, { name: regex }];
  }
  if (department) filter.department = department;
  if (type) filter.type = type;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate('department', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ code: 1 }),
    Course.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(courses, total, page, limit),
  });
});

/**
 * GET /api/courses/:id
 */
export const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('department', 'name code');
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  res.status(200).json({ success: true, data: { course } });
});

/**
 * POST /api/courses
 */
export const createCourse = asyncHandler(async (req, res) => {
  const { code, department } = req.body;

  const existing = await Course.findOne({ code });
  if (existing) {
    throw ApiError.conflict('Course code already exists');
  }

  if (department) {
    const dept = await Department.findById(department);
    if (!dept) {
      throw ApiError.notFound('Department not found');
    }
  }

  const course = await Course.create(req.body);

  await AuditLog.create({
    action: 'CREATE_COURSE',
    entity: 'Course',
    entityId: course._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { code: course.code, name: course.name },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Course created successfully',
    data: { course },
  });
});

/**
 * PUT /api/courses/:id
 */
export const updateCourse = asyncHandler(async (req, res) => {
  const { code, department } = req.body;

  if (code) {
    const existing = await Course.findOne({ code, _id: { $ne: req.params.id } });
    if (existing) {
      throw ApiError.conflict('Course code already exists');
    }
  }
  if (department) {
    const dept = await Department.findById(department);
    if (!dept) {
      throw ApiError.notFound('Department not found');
    }
  }

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).populate('department', 'name code');

  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  await AuditLog.create({
    action: 'UPDATE_COURSE',
    entity: 'Course',
    entityId: course._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Course updated successfully',
    data: { course },
  });
});

/**
 * PATCH /api/courses/:id/status
 */
export const toggleCourseStatus = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  course.isActive = !course.isActive;
  await course.save();

  await AuditLog.create({
    action: 'TOGGLE_COURSE_STATUS',
    entity: 'Course',
    entityId: course._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: course.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Course ${course.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { course },
  });
});
