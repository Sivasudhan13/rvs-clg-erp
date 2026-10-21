import Regulation from '../models/Regulation.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/regulations
 */
export const getRegulations = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, isActive } = req.query;

  const filter = {};
  if (search) {
    filter.name = new RegExp(search, 'i');
  }
  if (department) filter.department = department;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [regulations, total] = await Promise.all([
    Regulation.find(filter)
      .populate('department', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ year: -1 }),
    Regulation.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(regulations, total, page, limit),
  });
});

/**
 * GET /api/regulations/:id
 */
export const getRegulationById = asyncHandler(async (req, res) => {
  const regulation = await Regulation.findById(req.params.id).populate(
    'department',
    'name code'
  );
  if (!regulation) {
    throw ApiError.notFound('Regulation not found');
  }
  res.status(200).json({ success: true, data: { regulation } });
});

/**
 * POST /api/regulations
 */
export const createRegulation = asyncHandler(async (req, res) => {
  const { name, year } = req.body;

  const existing = await Regulation.findOne({ name, year });
  if (existing) {
    throw ApiError.conflict('Regulation with this name already exists for the given year');
  }

  const regulation = await Regulation.create(req.body);

  await AuditLog.create({
    action: 'CREATE_REGULATION',
    entity: 'Regulation',
    entityId: regulation._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { name, year },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Regulation created successfully',
    data: { regulation },
  });
});

/**
 * PUT /api/regulations/:id
 */
export const updateRegulation = asyncHandler(async (req, res) => {
  const { name, year } = req.body;

  if (name || year !== undefined) {
    const current = await Regulation.findById(req.params.id);
    if (!current) {
      throw ApiError.notFound('Regulation not found');
    }
    const checkName = name ?? current.name;
    const checkYear = year ?? current.year;
    const existing = await Regulation.findOne({
      name: checkName,
      year: checkYear,
      _id: { $ne: req.params.id },
    });
    if (existing) {
      throw ApiError.conflict('Regulation with this name already exists for the given year');
    }
  }

  const regulation = await Regulation.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).populate('department', 'name code');

  if (!regulation) {
    throw ApiError.notFound('Regulation not found');
  }

  await AuditLog.create({
    action: 'UPDATE_REGULATION',
    entity: 'Regulation',
    entityId: regulation._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Regulation updated successfully',
    data: { regulation },
  });
});

/**
 * PATCH /api/regulations/:id/status
 */
export const toggleRegulationStatus = asyncHandler(async (req, res) => {
  const regulation = await Regulation.findById(req.params.id);
  if (!regulation) {
    throw ApiError.notFound('Regulation not found');
  }

  regulation.isActive = !regulation.isActive;
  await regulation.save();

  await AuditLog.create({
    action: 'TOGGLE_REGULATION_STATUS',
    entity: 'Regulation',
    entityId: regulation._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: regulation.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Regulation ${regulation.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { regulation },
  });
});
