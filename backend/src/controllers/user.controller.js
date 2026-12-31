import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Faculty from '../models/Faculty.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { NODE_ENV } from '../config/env.js';

/**
 * GET /api/users
 * Paginated list with search and filters
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, role, isActive, department, userType } = req.query;

  const filter = {};

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { employeeId: regex },
    ];
  }

  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (department) filter.department = department;
  if (userType) filter.userType = userType;

  const [users, total] = await Promise.all([
    User.find(filter)
      .populate('department', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(users, total, page, limit),
  });
});

/**
 * GET /api/users/:id
 */
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate('department', 'name code')
    .populate('reportingManager', 'firstName lastName email');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.status(200).json({ success: true, data: { user } });
});

/**
 * POST /api/users
 * Admin creates a new user
 */
export const createUser = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  // Clean empty string fields that would trigger Mongoose ObjectId CastError or duplicate key errors
  ['department', 'employeeId', 'reportingManager', 'designation', 'prefix', 'gender', 'dateOfBirth', 'altMobile'].forEach((k) => {
    if (payload[k] === '' || payload[k] === null) delete payload[k];
  });

  // Derive userType from role if not explicitly set
  if (!req.body.userType) {
    if (['faculty', 'hod'].includes(payload.role)) payload.userType = 'faculty';
    else if (payload.role === 'student') payload.userType = 'student';
    else if (['admin', 'super_admin'].includes(payload.role)) payload.userType = 'admin';
    else payload.userType = 'staff';
  }

  const { email, employeeId } = payload;

  // Check for duplicate email
  const emailExists = await User.findOne({ email });
  if (emailExists) {
    throw ApiError.conflict('Email already in use');
  }

  // Check for duplicate employeeId if provided
  if (employeeId) {
    const empExists = await User.findOne({ employeeId });
    if (empExists) {
      throw ApiError.conflict('Employee ID already in use');
    }
  }

  const user = await User.create(payload);

  // Auto-create Faculty directory profile when creating faculty or hod with a department
  if (['faculty', 'hod'].includes(user.role) && user.department) {
    const facId = user.employeeId || `FAC-${Date.now().toString().slice(-6)}`;
    const existingFac = await Faculty.findOne({ $or: [{ user: user._id }, { facultyId: facId }] });
    if (!existingFac) {
      await Faculty.create({
        facultyId: facId,
        user: user._id,
        department: user.department,
        designation: user.designation,
      }).catch(() => {});
    }
  }

  await AuditLog.create({
    action: 'CREATE_USER',
    entity: 'User',
    entityId: user._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { email: user.email, role: user.role },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: { user },
  });
});

/**
 * PATCH /api/users/:id
 * Update allowed fields (not password, not role)
 */
export const updateUser = asyncHandler(async (req, res) => {
  // Disallow modifying sensitive fields via this endpoint
  const { password, role, ...updateData } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true, runValidators: true }
  )
    .populate('department', 'name code')
    .populate('reportingManager', 'firstName lastName email');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await AuditLog.create({
    action: 'UPDATE_USER',
    entity: 'User',
    entityId: user._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: updateData,
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: { user },
  });
});

/**
 * PATCH /api/users/:id/role
 * super_admin only — change user role
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  // Prevent assigning super_admin unless actor is super_admin
  if (role === 'super_admin' && req.user.role !== 'super_admin') {
    throw ApiError.forbidden('Only super_admin can assign the super_admin role');
  }

  // Prevent changing your own role
  if (req.params.id === req.user._id.toString()) {
    throw ApiError.badRequest('You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { role } },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await AuditLog.create({
    action: 'UPDATE_ROLE',
    entity: 'User',
    entityId: user._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { role },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'User role updated successfully',
    data: { user },
  });
});

/**
 * PATCH /api/users/:id/status
 * Toggle isActive
 */
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Prevent self-deactivation
  if (user._id.toString() === req.user._id.toString()) {
    throw ApiError.badRequest('You cannot deactivate your own account');
  }

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });

  await AuditLog.create({
    action: user.isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
    entity: 'User',
    entityId: user._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { isActive: user.isActive },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { user },
  });
});

/**
 * PATCH /api/users/:id/photo
 * Upload / replace profile photo. File is stored on disk via multer diskStorage.
 * Only the relative URL path is stored in the User document (not base64).
 * Allowed: admin / super_admin (any user), or the user updating their own photo.
 */
export const uploadProfilePhoto = asyncHandler(async (req, res) => {
  const isAdminActor = req.user.role === 'admin' || req.user.role === 'super_admin';
  const isSelf = req.user._id.toString() === req.params.id;

  if (!isAdminActor && !isSelf) {
    throw ApiError.forbidden('You do not have permission to update this profile photo');
  }

  if (!req.file) {
    throw ApiError.badRequest('No file uploaded');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Store the public URL path so the frontend can load it via /uploads/profiles/<filename>
  const photoPath = `/uploads/profiles/${req.file.filename}`;
  user.profilePhoto = photoPath;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Profile photo updated',
    data: { profilePhoto: user.profilePhoto },
  });
});

/**
 * PATCH /api/users/:id/reset-credentials
 * Admin resets a user's password to a temporary one
 */
export const resetUserCredentials = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Generate 10-char temporary password
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#!';
  let tempPassword = '';
  for (let i = 0; i < 10; i++) {
    tempPassword += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const hash = await bcrypt.hash(tempPassword, 12);
  user.password = hash; // Already hashed — skip pre-save hook double-hash
  user.passwordResetRequired = true;

  // Save without triggering the pre-save password hashing again
  await User.updateOne(
    { _id: user._id },
    { $set: { password: hash, passwordResetRequired: true } }
  );

  await AuditLog.create({
    action: 'RESET_CREDENTIALS',
    entity: 'User',
    entityId: user._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
  }).catch(() => {});

  // In production, tempPassword would be delivered via email.
  // Only expose it in the response body during development.
  const responseData = {
    success: true,
    message: 'Credentials reset. User must change password on next login.',
  };
  if (NODE_ENV === 'development') {
    responseData.data = { tempPassword };
  }

  res.status(200).json(responseData);
});
