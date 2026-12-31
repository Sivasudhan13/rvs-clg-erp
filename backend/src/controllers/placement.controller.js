import PlacementCompany from '../models/PlacementCompany.js';
import PlacementDrive from '../models/PlacementDrive.js';
import TrainingSession from '../models/TrainingSession.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Dashboard Summary & Reminders ────────────────────────────────

export const getPlacementSummary = asyncHandler(async (_req, res) => {
  const [companies, drives, trainings, teamMembers] = await Promise.all([
    PlacementCompany.find().populate('assignedCoordinator', 'firstName lastName role'),
    PlacementDrive.find()
      .populate('company', 'name')
      .populate({
        path: 'applicants.student',
        select: 'rollNumber batch',
        populate: { path: 'user', select: 'firstName lastName email' },
      }),
    TrainingSession.find().sort({ sessionDate: -1 }),
    User.find({
      role: { $in: ['placement_officer', 'training_officer'] },
      isActive: true,
    }).select('firstName lastName email role designation'),
  ]);

  const placedList = [];
  let highestCtc = 0;
  let totalCtc = 0;

  for (const d of drives) {
    for (const app of d.applicants || []) {
      if (app.roundStatus === 'selected') {
        const ctc = Number(app.packageLpa || d.packageLpa || 0);
        if (ctc > highestCtc) highestCtc = ctc;
        totalCtc += ctc;
        placedList.push({
          student: app.student,
          company: d.company?.name,
          jobRole: d.jobRole,
          packageLpa: ctc,
          driveDate: d.driveDate,
        });
      }
    }
  }

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const dueFollowUps = companies.filter(
    (c) => c.nextFollowUpDate && new Date(c.nextFollowUpDate) <= endOfToday
  );

  res.status(200).json({
    success: true,
    data: {
      totalCompanies: companies.length,
      upcomingDrives: drives.filter((d) => d.status === 'upcoming').length,
      totalDrives: drives.length,
      placedCount: placedList.length,
      highestCtc,
      averageCtc: placedList.length ? Number((totalCtc / placedList.length).toFixed(2)) : 0,
      trainingsCount: trainings.length,
      dueFollowUps,
      placedList,
      teamMembers,
    },
  });
});

// ─── Companies & Follow-up CRM ────────────────────────────────────

export const getCompanies = asyncHandler(async (_req, res) => {
  const companies = await PlacementCompany.find()
    .populate('assignedCoordinator', 'firstName lastName role')
    .populate('followUps.contactedBy', 'firstName lastName role')
    .sort({ nextFollowUpDate: 1, createdAt: -1 });

  res.status(200).json({ success: true, data: { companies } });
});

export const createCompany = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw ApiError.badRequest('Company name is required');

  const company = await PlacementCompany.create({
    ...req.body,
    assignedCoordinator: req.body.assignedCoordinator || req.user._id,
  });

  res.status(201).json({ success: true, message: 'Company added', data: { company } });
});

export const addCompanyFollowUp = asyncHandler(async (req, res) => {
  const { mode, notes, response, nextFollowUpDate } = req.body;
  if (!notes) throw ApiError.badRequest('Follow-up notes are required');

  const company = await PlacementCompany.findById(req.params.id);
  if (!company) throw ApiError.notFound('Company not found');

  company.followUps.push({
    contactedBy: req.user._id,
    contactDate: new Date(),
    mode: mode || 'Call',
    notes,
    response,
    nextFollowUpDate: nextFollowUpDate || undefined,
  });

  if (nextFollowUpDate) {
    company.nextFollowUpDate = nextFollowUpDate;
  }
  if (company.status === 'prospect') {
    company.status = 'contacted';
  }

  await company.save();
  res.status(200).json({ success: true, message: 'Follow-up logged', data: { company } });
});

// ─── Drives & Student Outcomes ────────────────────────────────────

export const getDrives = asyncHandler(async (_req, res) => {
  const drives = await PlacementDrive.find()
    .populate('company', 'name industry location')
    .populate('coordinator', 'firstName lastName')
    .populate({
      path: 'applicants.student',
      select: 'studentId rollNumber batch',
      populate: { path: 'user', select: 'firstName lastName email' },
    })
    .sort({ driveDate: -1 });

  res.status(200).json({ success: true, data: { drives } });
});

export const createDrive = asyncHandler(async (req, res) => {
  const { company, jobRole, packageLpa, driveDate } = req.body;
  if (!company || !jobRole || !packageLpa || !driveDate) {
    throw ApiError.badRequest('Company, job role, package (LPA), and drive date are required');
  }

  const drive = await PlacementDrive.create({
    ...req.body,
    coordinator: req.body.coordinator || req.user._id,
  });

  res.status(201).json({ success: true, message: 'Placement drive scheduled', data: { drive } });
});

export const applyForDrive = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findById(req.params.id);
  if (!drive) throw ApiError.notFound('Placement drive not found');

  let studentId = req.body.studentId;
  if (req.user.role === 'student' || !studentId) {
    const stu = await Student.findOne({ user: req.user._id });
    if (!stu) throw ApiError.badRequest('Student profile not found');
    studentId = stu._id;
  }

  const exists = drive.applicants.some((a) => a.student.toString() === studentId.toString());
  if (exists) {
    throw ApiError.conflict('Student already registered for this drive');
  }

  drive.applicants.push({ student: studentId, roundStatus: 'registered', attended: false });
  await drive.save();

  res.status(200).json({ success: true, message: 'Registered for placement drive', data: { drive } });
});

export const updateApplicantStatus = asyncHandler(async (req, res) => {
  const { attended, roundStatus, packageLpa, remarks } = req.body;
  const drive = await PlacementDrive.findById(req.params.id);
  if (!drive) throw ApiError.notFound('Placement drive not found');

  const app = drive.applicants.id(req.params.appId);
  if (!app) throw ApiError.notFound('Applicant not found');

  if (attended !== undefined) app.attended = Boolean(attended);
  if (roundStatus) app.roundStatus = roundStatus;
  if (packageLpa !== undefined) app.packageLpa = Number(packageLpa);
  if (remarks !== undefined) app.remarks = remarks;

  await drive.save();
  res.status(200).json({ success: true, message: 'Applicant status updated', data: { drive } });
});

// ─── Training, Placement Games & Attendance ───────────────────────

export const getTrainings = asyncHandler(async (_req, res) => {
  const trainings = await TrainingSession.find()
    .populate('batch', 'name')
    .populate('conductedBy', 'firstName lastName')
    .populate({
      path: 'attendance.student',
      select: 'rollNumber',
      populate: { path: 'user', select: 'firstName lastName' },
    })
    .sort({ sessionDate: -1 });

  res.status(200).json({ success: true, data: { trainings } });
});

export const createTraining = asyncHandler(async (req, res) => {
  const { title, trainerName, sessionDate } = req.body;
  if (!title || !trainerName || !sessionDate) {
    throw ApiError.badRequest('Title, trainer name, and session date are required');
  }

  const training = await TrainingSession.create({
    ...req.body,
    conductedBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Training session created', data: { training } });
});

export const markTrainingAttendance = asyncHandler(async (req, res) => {
  const { attendance } = req.body;
  if (!Array.isArray(attendance)) {
    throw ApiError.badRequest('Attendance array is required');
  }

  const training = await TrainingSession.findById(req.params.id);
  if (!training) throw ApiError.notFound('Training session not found');

  training.attendance = attendance;
  await training.save();

  res.status(200).json({ success: true, message: 'Training attendance saved', data: { training } });
});
