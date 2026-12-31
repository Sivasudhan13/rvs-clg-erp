import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { JWT_SECRET, JWT_EXPIRES_IN, COOKIE_EXPIRES_IN, NODE_ENV } from '../config/env.js';

/**
 * Sign a JWT for the given user
 */
function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Set HTTP-only cookie with the JWT token
 */
function setTokenCookie(res, token) {
  const maxAge = COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000; // days -> ms
  res.cookie('token', token, {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge,
  });
}

/**
 * POST /api/auth/register
 * Create a new user (admin use)
 */
export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('Email already in use');
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    role: role || 'staff',
  });

  const token = signToken(user);
  setTokenCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: { user, token },
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Explicitly select password field (excluded by default)
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.unauthorized('Account deactivated. Contact your administrator.');
  }

  // Update last login timestamp
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  setTokenCookie(res, token);

  // Log the login action
  await AuditLog.create({
    action: 'LOGIN',
    entity: 'User',
    entityId: user._id,
    performedBy: user._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  }).catch(() => {}); // Non-fatal

  // Return user without password
  const userObj = user.toJSON();

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user: userObj, token },
  });
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('department', 'name code')
    .populate('reportingManager', 'firstName lastName email');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.status(200).json({
    success: true,
    data: { user },
  });
});

/**
 * POST /api/auth/forgot-password
 * Dev mode: returns a temporary password in response.
 * Production: this would send an email. Marked accordingly.
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal if email exists
    return res.status(200).json({
      success: true,
      message: 'If that email is registered, a password reset has been sent.',
    });
  }

  // Generate 8-character temporary password
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!';
  let tempPassword = '';
  for (let i = 0; i < 8; i++) {
    tempPassword += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  user.password = tempPassword;
  user.passwordResetRequired = true;
  await user.save();

  // TODO (production): send tempPassword via email instead of returning it
  const response = {
    success: true,
    message: 'Temporary password generated. Please change it after login.',
  };

  if (NODE_ENV === 'development') {
    response.tempPassword = tempPassword; // Only exposed in development
  }

  res.status(200).json(response);
});

/**
 * POST /api/auth/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  user.password = newPassword;
  user.passwordResetRequired = false;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully',
  });
});
