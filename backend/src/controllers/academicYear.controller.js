import AcademicYear from '../models/AcademicYear.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/academic-years
 * Paginated list with name search and isActive filter.
 */
export const getAcademicYears = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, isActive } = req.query;

  const filter = {};
  if (search) {
    filter.name = new RegExp(search, 'i');
  }
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [years, total] = await Promise.all([
    AcademicYear.find(filter).skip(skip).limit(limit).sort({ startDate: -1 }),
    AcademicYear.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(years, total, page, limit),
  });
});

/**
 * GET /api/academic-years/:id
 */
export const getAcademicYearById = asyncHandler(async (req, res) => {
  const year = await AcademicYear.findById(req.params.id);
  if (!year) {
    throw ApiError.notFound('Academic year not found');
  }
  res.status(200).json({ success: true, data: { year } });
});

/**
 * POST /api/academic-years
 */
export const createAcademicYear = asyncHandler(async (req, res) => {
  const { name, startDate, endDate, isCurrent } = req.body;

  const existing = await AcademicYear.findOne({ name });
  if (existing) {
    throw ApiError.conflict('Academic year name already exists');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (start >= end) {
    throw ApiError.badRequest('Start date must be before end date');
  }

  const year = await AcademicYear.create({ name, startDate, endDate, isCurrent });

  await AuditLog.create({
    action: 'CREATE_ACADEMIC_YEAR',
    entity: 'AcademicYear',
    entityId: year._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { name, startDate, endDate, isCurrent },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Academic year created successfully',
    data: { year },
  });
});

/**
 * PUT /api/academic-years/:id
 */
export const updateAcademicYear = asyncHandler(async (req, res) => {
  const { name, startDate, endDate } = req.body;

  // Re-check name uniqueness if changed
  if (name) {
    const existing = await AcademicYear.findOne({
      name,
      _id: { $ne: req.params.id },
    });
    if (existing) {
      throw ApiError.conflict('Academic year name already exists');
    }
  }

  // Re-check date order if both present
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) {
      throw ApiError.badRequest('Start date must be before end date');
    }
  }

  const year = await AcademicYear.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!year) {
    throw ApiError.notFound('Academic year not found');
  }

  await AuditLog.create({
    action: 'UPDATE_ACADEMIC_YEAR',
    entity: 'AcademicYear',
    entityId: year._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: req.body,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Academic year updated successfully',
    data: { year },
  });
});

/**
 * PATCH /api/academic-years/:id/status
 * Toggle isActive.
 */
export const toggleAcademicYearStatus = asyncHandler(async (req, res) => {
  const year = await AcademicYear.findById(req.params.id);
  if (!year) {
    throw ApiError.notFound('Academic year not found');
  }

  year.isActive = !year.isActive;
  await year.save();

  await AuditLog.create({
    action: 'TOGGLE_ACADEMIC_YEAR_STATUS',
    entity: 'AcademicYear',
    entityId: year._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: year.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Academic year ${year.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { year },
  });
});

/**
 * PATCH /api/academic-years/:id/activate
 * Set isCurrent=true; the pre-save hook clears isCurrent on all other years.
 */
export const setActiveAcademicYear = asyncHandler(async (req, res) => {
  const year = await AcademicYear.findById(req.params.id);
  if (!year) {
    throw ApiError.notFound('Academic year not found');
  }

  year.isCurrent = true;
  await year.save(); // pre-save hook deactivates others

  await AuditLog.create({
    action: 'SET_ACTIVE_ACADEMIC_YEAR',
    entity: 'AcademicYear',
    entityId: year._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isCurrent: true },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Academic year set as current successfully',
    data: { year },
  });
});
