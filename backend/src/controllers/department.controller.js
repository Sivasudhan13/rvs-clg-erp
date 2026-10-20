import Department from '../models/Department.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/departments
 * Public — no auth required
 */
export const getAllDepartments = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, isActive } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { code: regex }];
  }
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [departments, total] = await Promise.all([
    Department.find(filter)
      .populate('head', 'firstName lastName email')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Department.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(departments, total, page, limit),
  });
});

/**
 * GET /api/departments/:id
 */
export const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id).populate(
    'head',
    'firstName lastName email designation'
  );

  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  res.status(200).json({ success: true, data: { department } });
});

/**
 * POST /api/departments
 */
export const createDepartment = asyncHandler(async (req, res) => {
  const { name, code } = req.body;

  const existing = await Department.findOne({ $or: [{ name }, { code }] });
  if (existing) {
    throw ApiError.conflict(
      existing.name === name ? 'Department name already exists' : 'Department code already exists'
    );
  }

  const department = await Department.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Department created successfully',
    data: { department },
  });
});

/**
 * PATCH /api/departments/:id
 */
export const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).populate('head', 'firstName lastName email');

  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  res.status(200).json({
    success: true,
    message: 'Department updated successfully',
    data: { department },
  });
});

/**
 * PATCH /api/departments/:id/status
 */
export const toggleDepartmentStatus = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  department.isActive = !department.isActive;
  await department.save();

  res.status(200).json({
    success: true,
    message: `Department ${department.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { department },
  });
});
