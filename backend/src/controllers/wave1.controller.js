import Parent from '../models/Parent.js';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import MarkEntry from '../models/MarkEntry.js';
import Notice from '../models/Notice.js';
import Certificate from '../models/Certificate.js';
import RolePermission from '../models/RolePermission.js';
import AuditLog from '../models/AuditLog.js';
import StudentAbsenceLog from '../models/StudentAbsenceLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Parent Portal ────────────────────────────────────────────────

export const getParentOverview = asyncHandler(async (req, res) => {
  const parent = await Parent.findOne({ user: req.user._id }).populate({
    path: 'students',
    populate: [
      { path: 'user', select: 'firstName lastName email profilePhoto' },
      {
        path: 'batch',
        select: 'name currentSemester program',
        populate: {
          path: 'program',
          select: 'name code degree department',
          populate: { path: 'department', select: 'name code' },
        },
      },
    ],
  });

  if (!parent) {
    return res.status(200).json({
      success: true,
      data: { parent: null, childrenData: [] },
    });
  }

  const childrenData = await Promise.all(
    (parent.students || []).map(async (student) => {
      const [attendanceRecords, marks, certificates, absenceLogs] = await Promise.all([
        Attendance.find({ 'records.student': student._id }).select('date records course'),
        MarkEntry.find({ student: student._id })
          .populate({
            path: 'assessment',
            select: 'name type maxMarks course',
            populate: { path: 'course', select: 'code name' },
          })
          .limit(20),
        Certificate.find({ student: student._id }).sort({ createdAt: -1 }),
        StudentAbsenceLog.find({ student: student._id })
          .populate('course', 'code name')
          .populate('markedBy', 'firstName lastName')
          .populate('reviewedBy', 'firstName lastName')
          .sort({ date: -1, period: -1 }),
      ]);

      let totalPeriods = 0;
      let presentPeriods = 0;
      for (const att of attendanceRecords) {
        const rec = att.records.find(
          (r) => r.student && r.student.toString() === student._id.toString()
        );
        if (rec) {
          totalPeriods++;
          if (rec.status === 'present' || rec.status === 'od') {
            presentPeriods++;
          }
        }
      }

      const attendancePercentage =
        totalPeriods > 0 ? Math.round((presentPeriods / totalPeriods) * 100) : 100;

      return {
        student,
        attendanceSummary: {
          totalPeriods,
          presentPeriods,
          percentage: attendancePercentage,
        },
        marks,
        certificates,
        absenceLogs,
      };
    })
  );

  res.status(200).json({
    success: true,
    data: { parent, childrenData },
  });
});

// ─── Internal Notice Board ────────────────────────────────────────

export const getNotices = asyncHandler(async (req, res) => {
  const { category, includeArchived } = req.query;
  const filter = {};
  if (includeArchived !== 'true') {
    filter.isArchived = false;
  }
  if (category) {
    filter.category = category;
  }

  const privilegedRoles = ['super_admin', 'admin', 'principal', 'vice_principal', 'dean', 'management'];
  if (!privilegedRoles.includes(req.user.role)) {
    filter.targetRoles = { $in: ['all', req.user.role] };
  }

  const notices = await Notice.find(filter)
    .populate('publishedBy', 'firstName lastName role')
    .populate('department', 'name code')
    .sort({ publishDate: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { notices },
  });
});

export const createNotice = asyncHandler(async (req, res) => {
  const { title, content, category, targetRoles, department, attachmentUrl, expiryDate } = req.body;
  if (!title || !content) {
    throw ApiError.badRequest('Notice title and content are required');
  }

  const notice = await Notice.create({
    title,
    content,
    category: category || 'General',
    targetRoles: Array.isArray(targetRoles) && targetRoles.length > 0 ? targetRoles : ['all'],
    department: department || undefined,
    attachmentUrl,
    expiryDate: expiryDate || undefined,
    publishedBy: req.user._id,
  });

  const populated = await Notice.findById(notice._id)
    .populate('publishedBy', 'firstName lastName role')
    .populate('department', 'name code');

  res.status(201).json({
    success: true,
    message: 'Notice published successfully',
    data: { notice: populated },
  });
});

export const toggleArchiveNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) {
    throw ApiError.notFound('Notice not found');
  }
  notice.isArchived = !notice.isArchived;
  await notice.save();

  res.status(200).json({
    success: true,
    message: notice.isArchived ? 'Notice archived' : 'Notice restored',
    data: { notice },
  });
});

// ─── Certificate Management ───────────────────────────────────────

export const getCertificates = asyncHandler(async (req, res) => {
  const { status, type } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (type) filter.type = type;

  if (req.user.role === 'student') {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(200).json({ success: true, data: { certificates: [] } });
    }
    filter.student = student._id;
  }

  const certificates = await Certificate.find(filter)
    .populate({
      path: 'student',
      select: 'studentId rollNumber batch',
      populate: [
        { path: 'user', select: 'firstName lastName email' },
        { path: 'batch', select: 'name' },
      ],
    })
    .populate('approvedBy', 'firstName lastName role')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { certificates },
  });
});

export const requestCertificate = asyncHandler(async (req, res) => {
  const { type, purpose, studentId } = req.body;
  if (!type) {
    throw ApiError.badRequest('Certificate type is required');
  }

  let targetStudentId = studentId;
  if (req.user.role === 'student' || !targetStudentId) {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      throw ApiError.badRequest('Student profile not found');
    }
    targetStudentId = student._id;
  }

  const certificate = await Certificate.create({
    student: targetStudentId,
    type,
    purpose,
    requestedBy: req.user._id,
    status: 'pending',
  });

  const populated = await Certificate.findById(certificate._id).populate({
    path: 'student',
    select: 'studentId rollNumber',
    populate: { path: 'user', select: 'firstName lastName' },
  });

  await AuditLog.create({
    action: 'REQUEST_CERTIFICATE',
    entity: 'Certificate',
    entityId: certificate._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
    newData: { type, purpose },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Certificate request submitted',
    data: { certificate: populated },
  });
});

export const updateCertificateStatus = asyncHandler(async (req, res) => {
  const { status, remarks } = req.body;
  const cert = await Certificate.findById(req.params.id);
  if (!cert) {
    throw ApiError.notFound('Certificate request not found');
  }

  cert.status = status || cert.status;
  if (remarks !== undefined) cert.remarks = remarks;

  if (status === 'approved' || status === 'issued') {
    cert.approvedBy = req.user._id;
    if (!cert.certificateNumber) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      cert.certificateNumber = `RVS-CERT-${new Date().getFullYear()}-${rand}`;
    }
    if (status === 'issued') {
      cert.issuedAt = new Date();
    }
  }

  await cert.save();

  res.status(200).json({
    success: true,
    message: `Certificate marked as ${cert.status}`,
    data: { certificate: cert },
  });
});

// ─── Role Permissions ─────────────────────────────────────────────

export const getRolePermissions = asyncHandler(async (_req, res) => {
  const roles = await RolePermission.find().sort({ role: 1 });
  res.status(200).json({
    success: true,
    data: { roles },
  });
});

export const upsertRolePermission = asyncHandler(async (req, res) => {
  const { role } = req.params;
  const { label, portal, permissions } = req.body;

  const updated = await RolePermission.findOneAndUpdate(
    { role },
    {
      role,
      label: label || role,
      portal: portal || 'admin',
      permissions: permissions || [],
      updatedBy: req.user._id,
    },
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    message: 'Role permissions updated',
    data: { rolePermission: updated },
  });
});

// ─── My Activity & Login Logs (Student / Self) ────────────────────

export const getMyLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find({ performedBy: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(200).json({
    success: true,
    data: { logs },
  });
});

// ─── Student Absence & Leave Reason Logs ──────────────────────────

export const getAbsenceLogs = asyncHandler(async (req, res) => {
  const { status, batch, course } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (batch) filter.batch = batch;
  if (course) filter.course = course;

  if (req.user.role === 'student') {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(200).json({ success: true, data: { absenceLogs: [] } });
    }
    filter.student = student._id;
  } else if (req.user.role === 'parent') {
    const parent = await Parent.findOne({ user: req.user._id });
    if (!parent || !parent.students?.length) {
      return res.status(200).json({ success: true, data: { absenceLogs: [] } });
    }
    filter.student = { $in: parent.students };
  }

  const absenceLogs = await StudentAbsenceLog.find(filter)
    .populate({
      path: 'student',
      select: 'studentId rollNumber batch',
      populate: [
        { path: 'user', select: 'firstName lastName email' },
        { path: 'batch', select: 'name' },
      ],
    })
    .populate('course', 'code name')
    .populate('markedBy', 'firstName lastName role')
    .populate('reviewedBy', 'firstName lastName role')
    .sort({ date: -1, period: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { absenceLogs },
  });
});

export const submitAbsenceReason = asyncHandler(async (req, res) => {
  const { reason, leaveType } = req.body;
  if (!reason || !reason.trim()) {
    throw ApiError.badRequest('Reason is required');
  }

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw ApiError.badRequest('Student profile not found');
  }

  const log = await StudentAbsenceLog.findOne({
    _id: req.params.id,
    student: student._id,
  });
  if (!log) {
    throw ApiError.notFound('Absence log not found for this student');
  }

  log.reason = reason.trim();
  log.leaveType = leaveType || 'Leave';
  log.reasonSubmittedAt = new Date();
  log.status = 'reason_submitted';
  await log.save();

  await AuditLog.create({
    action: 'SUBMIT_ABSENCE_REASON',
    entity: 'StudentAbsenceLog',
    entityId: log._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { reason: log.reason, leaveType: log.leaveType, date: log.date, period: log.period },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: 'Absence reason filed successfully',
    data: { absenceLog: log },
  });
});

export const reviewAbsenceLog = asyncHandler(async (req, res) => {
  const { status, reviewRemarks } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    throw ApiError.badRequest('Status must be approved or rejected');
  }

  const log = await StudentAbsenceLog.findById(req.params.id);
  if (!log) {
    throw ApiError.notFound('Absence log not found');
  }

  log.status = status;
  log.reviewRemarks = reviewRemarks || '';
  log.reviewedBy = req.user._id;
  await log.save();

  res.status(200).json({
    success: true,
    message: `Absence reason ${status}`,
    data: { absenceLog: log },
  });
});
