import ProgramCourse from '../models/ProgramCourse.js';
import Program from '../models/Program.js';
import Course from '../models/Course.js';
import Regulation from '../models/Regulation.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/program-courses
 * NOTE: `academicYear` query param is accepted but not applied — ProgramCourse
 * has no academicYear field (curriculum mapping is not time-bound). This is a
 * documented design decision; see findings.
 */
export const getProgramCourses = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { program, semester, regulation } = req.query;

  const filter = {};
  if (program) filter.program = program;
  if (semester) filter.semester = Number(semester);
  if (regulation) filter.regulation = regulation;

  const [programCourses, total] = await Promise.all([
    ProgramCourse.find(filter)
      .populate('program', 'name code')
      .populate('course', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ semester: 1, course: 1 }),
    ProgramCourse.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(programCourses, total, page, limit),
  });
});

/**
 * GET /api/program-courses/:id
 */
export const getProgramCourseById = asyncHandler(async (req, res) => {
  const programCourse = await ProgramCourse.findById(req.params.id)
    .populate('program', 'name code')
    .populate('course', 'name code');

  if (!programCourse) {
    throw ApiError.notFound('Program course mapping not found');
  }
  res.status(200).json({ success: true, data: { programCourse } });
});

/**
 * POST /api/program-courses
 */
export const createProgramCourse = asyncHandler(async (req, res) => {
  const { program, course, semester, regulation, isElective } = req.body;

  const existing = await ProgramCourse.findOne({ program, course, semester, regulation });
  if (existing) {
    throw ApiError.conflict('Program-course mapping already exists for this semester/regulation');
  }

  const prog = await Program.findById(program);
  if (!prog) {
    throw ApiError.notFound('Program not found');
  }
  const crs = await Course.findById(course);
  if (!crs) {
    throw ApiError.notFound('Course not found');
  }
  if (regulation) {
    const reg = await Regulation.findById(regulation);
    if (!reg) {
      throw ApiError.notFound('Regulation not found');
    }
  }

  const programCourse = await ProgramCourse.create({
    program,
    course,
    semester,
    regulation,
    isElective,
  });

  await AuditLog.create({
    action: 'CREATE_PROGRAM_COURSE',
    entity: 'ProgramCourse',
    entityId: programCourse._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { program, course, semester, regulation, isElective },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Program-course mapping created successfully',
    data: { programCourse },
  });
});

/**
 * PUT /api/program-courses/:id
 */
export const updateProgramCourse = asyncHandler(async (req, res) => {
  const programCourse = await ProgramCourse.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  )
    .populate('program', 'name code')
    .populate('course', 'name code');

  if (!programCourse) {
    throw ApiError.notFound('Program course mapping not found');
  }

  await AuditLog.create({
    action: 'UPDATE_PROGRAM_COURSE',
    entity: 'ProgramCourse',
    entityId: programCourse._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Program-course mapping updated successfully',
    data: { programCourse },
  });
});

/**
 * DELETE /api/program-courses/:id
 */
export const deleteProgramCourse = asyncHandler(async (req, res) => {
  const programCourse = await ProgramCourse.findByIdAndDelete(req.params.id);
  if (!programCourse) {
    throw ApiError.notFound('Program course mapping not found');
  }

  await AuditLog.create({
    action: 'DELETE_PROGRAM_COURSE',
    entity: 'ProgramCourse',
    entityId: programCourse._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Program-course mapping deleted successfully',
  });
});

/**
 * POST /api/program-courses/bulk
 * Body is an array of program-course mappings. Validates each item individually
 * and reports successes and failures.
 */
export const bulkCreateProgramCourses = asyncHandler(async (req, res) => {
  const items = Array.isArray(req.body) ? req.body : [];
  const successes = [];
  const failures = [];

  for (const item of items) {
    try {
      const { program, course, semester, regulation, isElective } = item;

      const dup = await ProgramCourse.findOne({
        program,
        course,
        semester,
        regulation,
      });
      if (dup) {
        failures.push({ item, reason: 'Duplicate program-course mapping' });
        continue;
      }

      const prog = await Program.findById(program);
      if (!prog) {
        failures.push({ item, reason: 'Program not found' });
        continue;
      }
      const crs = await Course.findById(course);
      if (!crs) {
        failures.push({ item, reason: 'Course not found' });
        continue;
      }
      if (regulation) {
        const reg = await Regulation.findById(regulation);
        if (!reg) {
          failures.push({ item, reason: 'Regulation not found' });
          continue;
        }
      }

      const created = await ProgramCourse.create({
        program,
        course,
        semester,
        regulation,
        isElective,
      });
      successes.push(created);

      await AuditLog.create({
        action: 'CREATE_PROGRAM_COURSE',
        entity: 'ProgramCourse',
        entityId: created._id,
        performedBy: req.user._id,
        ipAddress: req.ip,
        newData: { program, course, semester, regulation, isElective },
      }).catch(() => {});
    } catch (err) {
      failures.push({ item, reason: err.message || 'Failed to create program-course mapping' });
    }
  }

  res.status(200).json({
    success: true,
    data: { successes, failures },
  });
});
