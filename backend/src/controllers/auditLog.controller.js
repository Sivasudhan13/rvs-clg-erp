import AuditLog from '../models/AuditLog.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

/**
 * GET /api/audit-logs
 * Paginated list of audit log entries with optional filters.
 * Query params: action, entity, actorUserId, startDate, endDate, page, limit
 */
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { action, entity, actorUserId, startDate, endDate } = req.query;

  const filter = {};

  if (action) filter.action = action;
  if (entity) filter.entity = entity;
  if (actorUserId) filter.performedBy = actorUserId;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('performedBy', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(logs, total, page, limit),
  });
});
