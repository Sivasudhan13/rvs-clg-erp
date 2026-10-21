import Section from '../models/Section.js';
import Department from '../models/Department.js';
import Batch from '../models/Batch.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/sections
 */
export const getSections = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, departmentId, isActive } = req.query;

  const filter = {};
  if (search) {
    filter.name = new RegExp(search, 'i');
  }
  if (departmentId) filter.departmentId = departmentId;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [sections, total] = await Promise.all([
    Section.find(filter)
      .populate('departmentId', 'name code')
      .populate('batchId', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Section.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(sections, total, page, limit),
  });
});

/**
 * GET /api/sections/:id
 */
export const getSectionById = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id)
    .populate('departmentId', 'name code')
    .populate('batchId', 'name');

  if (!section) {
    throw ApiError.notFound('Section not found');
  }
  res.status(200).json({ success: true, data: { section } });
});

/**
 * POST /api/sections
 */
export const createSection = asyncHandler(async (req, res) => {
  const { name, departmentId, batchId } = req.body;

  const existing = await Section.findOne({ name, departmentId });
  if (existing) {
    throw ApiError.conflict('Section name already exists for this department');
  }

  if (departmentId) {
    const dept = await Department.findById(departmentId);
    if (!dept) {
      throw ApiError.notFound('Department not found');
    }
  }
  if (batchId) {
    const batch = await Batch.findById(batchId);
    if (!batch) {
      throw ApiError.notFound('Batch not found');
    }
  }

  const section = await Section.create(req.body);

  await AuditLog.create({
    action: 'CREATE_SECTION',
    entity: 'Section',
    entityId: section._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { name, departmentId, batchId },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Section created successfully',
    data: { section },
  });
});

/**
 * PUT /api/sections/:id
 */
export const updateSection = asyncHandler(async (req, res) => {
  const { name, departmentId, batchId } = req.body;

  if (name || departmentId) {
    const current = await Section.findById(req.params.id);
    if (!current) {
      throw ApiError.notFound('Section not found');
    }
    const checkName = name ?? current.name;
    const checkDept = departmentId ?? current.departmentId;
    const existing = await Section.findOne({
      name: checkName,
      departmentId: checkDept,
      _id: { $ne: req.params.id },
    });
    if (existing) {
      throw ApiError.conflict('Section name already exists for this department');
    }
  }

  if (departmentId) {
    const dept = await Department.findById(departmentId);
    if (!dept) {
      throw ApiError.notFound('Department not found');
    }
  }
  if (batchId) {
    const batch = await Batch.findById(batchId);
    if (!batch) {
      throw ApiError.notFound('Batch not found');
    }
  }

  const section = await Section.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  )
    .populate('departmentId', 'name code')
    .populate('batchId', 'name');

  if (!section) {
    throw ApiError.notFound('Section not found');
  }

  await AuditLog.create({
    action: 'UPDATE_SECTION',
    entity: 'Section',
    entityId: section._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Section updated successfully',
    data: { section },
  });
});

/**
 * PATCH /api/sections/:id/status
 */
export const toggleSectionStatus = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id);
  if (!section) {
    throw ApiError.notFound('Section not found');
  }

  section.isActive = !section.isActive;
  await section.save();

  await AuditLog.create({
    action: 'TOGGLE_SECTION_STATUS',
    entity: 'Section',
    entityId: section._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: section.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Section ${section.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { section },
  });
});
