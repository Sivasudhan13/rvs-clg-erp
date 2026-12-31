import Batch from '../models/Batch.js';
import Program from '../models/Program.js';
import AcademicYear from '../models/AcademicYear.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/batches
 */
export const getBatches = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, program, academicYear, isActive } = req.query;

  const filter = {};
  if (search) {
    filter.name = new RegExp(search, 'i');
  }
  // Department lives on Program; resolve to a set of program ids when no
  // explicit program filter is supplied.
  if (program) {
    filter.program = program;
  } else if (department) {
    const deptPrograms = await Program.find({ department }).select('_id');
    filter.program = { $in: deptPrograms.map((p) => p._id) };
  }
  if (academicYear) filter.academicYear = academicYear;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .populate({ path: 'program', populate: { path: 'department', select: 'name code' } })
      .populate('academicYear', 'name')
      .populate({ path: 'classAdvisor', populate: { path: 'user', select: 'firstName lastName email' } })
      .populate({ path: 'tutors', populate: { path: 'user', select: 'firstName lastName email' } })
      .populate({ path: 'coordinators.faculty', populate: { path: 'user', select: 'firstName lastName email' } })
      .skip(skip)
      .limit(limit)
      .sort({ startYear: -1 }),
    Batch.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(batches, total, page, limit),
  });
});

/**
 * GET /api/batches/:id
 */
export const getBatchById = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id)
    .populate({ path: 'program', populate: { path: 'department', select: 'name code' } })
    .populate('academicYear', 'name isCurrent');

  if (!batch) {
    throw ApiError.notFound('Batch not found');
  }
  res.status(200).json({ success: true, data: { batch } });
});

/**
 * POST /api/batches
 */
export const createBatch = asyncHandler(async (req, res) => {
  const { name, program, academicYear } = req.body;

  const existing = await Batch.findOne({ name, program, academicYear });
  if (existing) {
    throw ApiError.conflict('Batch name already exists for this program/academic year');
  }

  const prog = await Program.findById(program);
  if (!prog) {
    throw ApiError.notFound('Program not found');
  }

  if (academicYear) {
    const ay = await AcademicYear.findById(academicYear);
    if (!ay) {
      throw ApiError.notFound('Academic year not found');
    }
  }

  const batch = await Batch.create(req.body);

  await AuditLog.create({
    action: 'CREATE_BATCH',
    entity: 'Batch',
    entityId: batch._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { name, program, academicYear },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Batch created successfully',
    data: { batch },
  });
});

/**
 * PUT /api/batches/:id
 */
export const updateBatch = asyncHandler(async (req, res) => {
  const { name, program, academicYear } = req.body;

  if (name || program || academicYear) {
    const current = await Batch.findById(req.params.id);
    if (!current) {
      throw ApiError.notFound('Batch not found');
    }
    const checkName = name ?? current.name;
    const checkProgram = program ?? current.program;
    const checkAY = academicYear ?? current.academicYear;
    const existing = await Batch.findOne({
      name: checkName,
      program: checkProgram,
      academicYear: checkAY,
      _id: { $ne: req.params.id },
    });
    if (existing) {
      throw ApiError.conflict('Batch name already exists for this program/academic year');
    }
  }

  if (program) {
    const prog = await Program.findById(program);
    if (!prog) {
      throw ApiError.notFound('Program not found');
    }
  }
  if (academicYear) {
    const ay = await AcademicYear.findById(academicYear);
    if (!ay) {
      throw ApiError.notFound('Academic year not found');
    }
  }

  const batch = await Batch.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  )
    .populate({ path: 'program', populate: { path: 'department', select: 'name code' } })
    .populate('academicYear', 'name isCurrent');

  if (!batch) {
    throw ApiError.notFound('Batch not found');
  }

  await AuditLog.create({
    action: 'UPDATE_BATCH',
    entity: 'Batch',
    entityId: batch._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Batch updated successfully',
    data: { batch },
  });
});

/**
 * PATCH /api/batches/:id/status
 */
export const toggleBatchStatus = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) {
    throw ApiError.notFound('Batch not found');
  }

  batch.isActive = !batch.isActive;
  await batch.save();

  await AuditLog.create({
    action: 'TOGGLE_BATCH_STATUS',
    entity: 'Batch',
    entityId: batch._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: batch.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Batch ${batch.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { batch },
  });
});
