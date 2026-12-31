import AdmissionApplication from '../models/AdmissionApplication.js';
import FeeStructure from '../models/FeeStructure.js';
import StudentFeeLedger from '../models/StudentFeeLedger.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Batch from '../models/Batch.js';
import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Admissions ───────────────────────────────────────────────────

export const getAdmissions = asyncHandler(async (req, res) => {
  const { status, quota, department } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (quota) filter.quota = quota;
  if (department) filter.preferredDepartment = department;

  const applications = await AdmissionApplication.find(filter)
    .populate('preferredDepartment', 'name code')
    .populate('targetBatch', 'name')
    .populate('enrolledStudent', 'studentId rollNumber admissionNumber')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: { applications } });
});

export const createAdmission = asyncHandler(async (req, res) => {
  const { applicantName, email, phone, preferredDepartment } = req.body;
  if (!applicantName || !email || !phone || !preferredDepartment) {
    throw ApiError.badRequest('Applicant name, email, phone, and preferred department are required');
  }

  const app = await AdmissionApplication.create({
    ...req.body,
    processedBy: req.user._id,
  });

  const populated = await AdmissionApplication.findById(app._id)
    .populate('preferredDepartment', 'name code')
    .populate('targetBatch', 'name');

  res.status(201).json({
    success: true,
    message: 'Admission application created',
    data: { application: populated },
  });
});

export const updateAdmission = asyncHandler(async (req, res) => {
  const app = await AdmissionApplication.findById(req.params.id);
  if (!app) throw ApiError.notFound('Admission application not found');

  Object.assign(app, req.body);
  app.processedBy = req.user._id;
  await app.save();

  const populated = await AdmissionApplication.findById(app._id)
    .populate('preferredDepartment', 'name code')
    .populate('targetBatch', 'name');

  res.status(200).json({
    success: true,
    message: 'Admission application updated',
    data: { application: populated },
  });
});

export const confirmAdmission = asyncHandler(async (req, res) => {
  const app = await AdmissionApplication.findById(req.params.id).populate('preferredDepartment');
  if (!app) throw ApiError.notFound('Admission application not found');
  if (app.status === 'confirmed' && app.enrolledStudent) {
    throw ApiError.badRequest('Admission is already confirmed and enrolled');
  }

  let batchId = req.body.batchId || app.targetBatch;
  if (!batchId) {
    const firstBatch = await Batch.findOne().sort({ createdAt: -1 });
    batchId = firstBatch?._id;
  }
  if (!batchId) {
    throw ApiError.badRequest('No target batch available to enroll student');
  }

  const nameParts = app.applicantName.trim().split(/\s+/);
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ') || 'Student';

  let user = await User.findOne({ email: app.email });
  if (!user) {
    user = await User.create({
      firstName,
      lastName,
      email: app.email,
      password: req.body.defaultPassword || 'Student@123',
      role: 'student',
      userType: 'student',
      department: app.preferredDepartment?._id || app.preferredDepartment,
      gender: app.gender || 'Male',
      dateOfBirth: app.dateOfBirth,
      altMobile: app.phone,
    });
  }

  const rand = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  const admissionNumber = `RVS-ADM-${year}-${rand}`;
  const studentId = `STU-${year}-${rand}`;
  const rollNumber = `${String(year).slice(-2)}${app.preferredDepartment?.code || 'GEN'}${rand}`;

  let student = await Student.findOne({ user: user._id });
  if (!student) {
    student = await Student.create({
      studentId,
      user: user._id,
      batch: batchId,
      rollNumber,
      admissionDate: new Date(),
      admissionNumber,
      guardianName: app.fatherName || app.motherName || 'Guardian',
      guardianPhone: app.parentPhone || app.phone,
      address: app.address,
      bloodGroup: app.bloodGroup,
      status: 'active',
    });
  }

  // Auto-initialize Fee Ledger from matching FeeStructure
  const feeStruct =
    (await FeeStructure.findOne({ batch: batchId })) ||
    (await FeeStructure.findOne({ department: app.preferredDepartment?._id })) ||
    (await FeeStructure.findOne());

  const totalFee = feeStruct ? feeStruct.totalAmount : 50000;
  await StudentFeeLedger.create({
    student: student._id,
    feeStructure: feeStruct?._id,
    semester: 1,
    totalFee,
  });

  app.status = 'confirmed';
  app.admissionNumber = admissionNumber;
  app.targetBatch = batchId;
  app.enrolledStudent = student._id;
  app.processedBy = req.user._id;
  await app.save();

  await AuditLog.create({
    action: 'CONFIRM_ADMISSION',
    entity: 'AdmissionApplication',
    entityId: app._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { admissionNumber, studentId, rollNumber },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Admission confirmed! Enrolled as ${rollNumber} & Fee Ledger initialized.`,
    data: { application: app, student },
  });
});

// ─── Accounts & Fee Management (Offline / Manual Ledger) ──────────

export const getAccountsSummary = asyncHandler(async (_req, res) => {
  const ledgers = await StudentFeeLedger.find();
  let totalExpected = 0;
  let totalConcession = 0;
  let totalCollected = 0;
  let totalPending = 0;

  for (const l of ledgers) {
    totalExpected += Number(l.totalFee || 0);
    totalConcession += Number(l.concessionAmount || 0);
    totalCollected += Number(l.paidAmount || 0);
    totalPending += Number(l.balanceAmount || 0);
  }

  res.status(200).json({
    success: true,
    data: {
      totalExpected,
      totalConcession,
      totalCollected,
      totalPending,
      ledgerCount: ledgers.length,
    },
  });
});

export const getFeeStructures = asyncHandler(async (_req, res) => {
  const structures = await FeeStructure.find()
    .populate('department', 'name code')
    .populate('batch', 'name')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { structures } });
});

export const createFeeStructure = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw ApiError.badRequest('Fee structure name is required');
  const structure = await FeeStructure.create({
    ...req.body,
    createdBy: req.user._id,
  });
  res.status(201).json({
    success: true,
    message: 'Fee structure created',
    data: { structure },
  });
});

export const getFeeLedgers = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  if (req.user.role === 'student') {
    const stu = await Student.findOne({ user: req.user._id });
    if (!stu) return res.status(200).json({ success: true, data: { ledgers: [] } });
    filter.student = stu._id;
  } else if (req.user.role === 'parent') {
    const par = await Parent.findOne({ user: req.user._id });
    if (!par || !par.students?.length) {
      return res.status(200).json({ success: true, data: { ledgers: [] } });
    }
    filter.student = { $in: par.students };
  }

  const ledgers = await StudentFeeLedger.find(filter)
    .populate({
      path: 'student',
      select: 'studentId rollNumber admissionNumber batch',
      populate: [
        { path: 'user', select: 'firstName lastName email' },
        { path: 'batch', select: 'name' },
      ],
    })
    .populate('feeStructure', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: { ledgers } });
});

export const createFeeLedger = asyncHandler(async (req, res) => {
  const { student, totalFee, semester, academicYear, feeStructure } = req.body;
  if (!student || totalFee === undefined) {
    throw ApiError.badRequest('Student and totalFee are required');
  }
  const ledger = await StudentFeeLedger.create({
    student,
    totalFee: Number(totalFee),
    semester: semester ? Number(semester) : 1,
    academicYear: academicYear || '2024-25',
    feeStructure: feeStructure || undefined,
  });
  res.status(201).json({ success: true, message: 'Student fee ledger created', data: { ledger } });
});

export const applyConcession = asyncHandler(async (req, res) => {
  const { concessionAmount, concessionReason } = req.body;
  const ledger = await StudentFeeLedger.findById(req.params.id);
  if (!ledger) throw ApiError.notFound('Fee ledger not found');

  ledger.concessionAmount = Number(concessionAmount || 0);
  ledger.concessionReason = concessionReason || '';
  await ledger.save();

  res.status(200).json({ success: true, message: 'Concession applied', data: { ledger } });
});

export const recordManualPayment = asyncHandler(async (req, res) => {
  const { amount, paymentMode, referenceNumber, bankName, remarks } = req.body;
  if (!amount || Number(amount) <= 0) {
    throw ApiError.badRequest('Valid payment amount is required');
  }

  const ledger = await StudentFeeLedger.findById(req.params.id);
  if (!ledger) throw ApiError.notFound('Fee ledger not found');

  const rand = Math.floor(1000 + Math.random() * 9000);
  const receiptNumber = `RVS-REC-${new Date().getFullYear()}-${rand}`;

  ledger.transactions.push({
    receiptNumber,
    amount: Number(amount),
    paymentMode: paymentMode || 'Cash',
    referenceNumber,
    bankName,
    remarks,
    paymentDate: new Date(),
    recordedBy: req.user._id,
  });

  await ledger.save();

  await AuditLog.create({
    action: 'RECORD_FEE_PAYMENT',
    entity: 'StudentFeeLedger',
    entityId: ledger._id,
    performedBy: req.user._id,
    ipAddress: req.ip,
    newData: { receiptNumber, amount: Number(amount), paymentMode },
  }).catch(() => {});

  res.status(200).json({
    success: true,
    message: `Payment recorded. Receipt: ${receiptNumber}`,
    data: { ledger, receiptNumber },
  });
});
