import Program from '../models/Program.js';
import Department from '../models/Department.js';
import Regulation from '../models/Regulation.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/programs
 */
export const getPrograms = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, isActive } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { code: regex }, { degree: regex }];
  }
  if (department) filter.department = department;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [programs, total] = await Promise.all([
    Program.find(filter)
      .populate('department', 'name code')
      .populate('regulation', 'name year')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Program.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(programs, total, page, limit),
  });
});

/**
 * GET /api/programs/:id
 */
export const getProgramById = asyncHandler(async (req, res) => {
  const program = await Program.findById(req.params.id)
    .populate('department', 'name code')
    .populate('regulation', 'name year');

  if (!program) {
    throw ApiError.notFound('Program not found');
  }
  res.status(200).json({ success: true, data: { program } });
});

/**
 * POST /api/programs
 */
export const createProgram = asyncHandler(async (req, res) => {
  const { code, department, regulation } = req.body;

  const existing = await Program.findOne({ code });
  if (existing) {
    throw ApiError.conflict('Program code already exists');
  }

  const dept = await Department.findById(department);
  if (!dept) {
    throw ApiError.notFound('Department not found');
  }

  if (regulation) {
    const reg = await Regulation.findById(regulation);
    if (!reg) {
      throw ApiError.notFound('Regulation not found');
    }
  }

  const program = await Program.create(req.body);

  await AuditLog.create({
    action: 'CREATE_PROGRAM',
    entity: 'Program',
    entityId: program._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { name: program.name, code: program.code },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Program created successfully',
    data: { program },
  });
});

/**
 * PUT /api/programs/:id
 */
export const updateProgram = asyncHandler(async (req, res) => {
  const { code, department, regulation } = req.body;

  if (code) {
    const existing = await Program.findOne({ code, _id: { $ne: req.params.id } });
    if (existing) {
      throw ApiError.conflict('Program code already exists');
    }
  }
  if (department) {
    const dept = await Department.findById(department);
    if (!dept) {
      throw ApiError.notFound('Department not found');
    }
  }
  if (regulation) {
    const reg = await Regulation.findById(regulation);
    if (!reg) {
      throw ApiError.notFound('Regulation not found');
    }
  }

  const program = await Program.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  )
    .populate('department', 'name code')
    .populate('regulation', 'name year');

  if (!program) {
    throw ApiError.notFound('Program not found');
  }

  await AuditLog.create({
    action: 'UPDATE_PROGRAM',
    entity: 'Program',
    entityId: program._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Program updated successfully',
    data: { program },
  });
});

/**
 * PATCH /api/programs/:id/status
 */
export const toggleProgramStatus = asyncHandler(async (req, res) => {
  const program = await Program.findById(req.params.id);
  if (!program) {
    throw ApiError.notFound('Program not found');
  }

  program.isActive = !program.isActive;
  await program.save();

  await AuditLog.create({
    action: 'TOGGLE_PROGRAM_STATUS',
    entity: 'Program',
    entityId: program._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: program.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Program ${program.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { program },
  });
});
