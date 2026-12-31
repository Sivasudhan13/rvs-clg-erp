/**
 * Academics Controller
 * Handles Student, Faculty, Course, Batch, Regulation, Program,
 * AcademicYear, Timetable, LessonPlan, Attendance, Assessment, and MarkEntry.
 */
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Batch from '../models/Batch.js';
import Regulation from '../models/Regulation.js';
import Program from '../models/Program.js';
import AcademicYear from '../models/AcademicYear.js';
import Timetable from '../models/Timetable.js';
import LessonPlan from '../models/LessonPlan.js';
import Attendance from '../models/Attendance.js';
import StudentAbsenceLog from '../models/StudentAbsenceLog.js';
import Parent from '../models/Parent.js';
import AuditLog from '../models/AuditLog.js';
import Assessment from '../models/Assessment.js';
import MarkEntry from '../models/MarkEntry.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

// ─── Generic helpers ──────────────────────────────────────────────────────────

function buildSearchFilter(search, fields) {
  if (!search) return {};
  const regex = new RegExp(search, 'i');
  return { $or: fields.map((f) => ({ [f]: regex })) };
}

// ─── Students ─────────────────────────────────────────────────────────────────

export const getAllStudents = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, batch, status } = req.query;

  const filter = {
    ...buildSearchFilter(search, ['studentId', 'rollNumber', 'admissionNumber']),
  };
  if (batch) filter.batch = batch;
  if (status) filter.status = status;

  if (req.user.role === 'student') {
    filter.user = req.user._id;
  } else if (req.user.role === 'parent') {
    const par = await Parent.findOne({ user: req.user._id }).select('students');
    filter._id = { $in: par?.students || [] };
  }

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('user', 'firstName lastName email profilePhoto')
      .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Student.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(students, total, page, limit) });
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('user', 'firstName lastName email profilePhoto gender dateOfBirth')
    .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } });

  if (!student) throw ApiError.notFound('Student not found');
  res.status(200).json({ success: true, data: { student } });
});

export const createStudent = asyncHandler(async (req, res) => {
  const {
    user: userId,
    firstName,
    lastName,
    email,
    password,
    batch,
    rollNumber,
    studentId,
    admissionNumber,
    admissionDate,
    guardianName,
    guardianPhone,
    address,
    bloodGroup,
    status,
  } = req.body;

  if (!batch) throw ApiError.badRequest('Batch is required');
  if (!rollNumber) throw ApiError.badRequest('Roll number is required');

  const existingRoll = await Student.findOne({ rollNumber: rollNumber.trim() });
  if (existingRoll) throw ApiError.conflict('Roll number already exists');

  let linkedUserId = userId;
  if (!linkedUserId) {
    if (!firstName || !lastName || !email) {
      throw ApiError.badRequest('First name, last name, and email are required to create a student account');
    }
    const existingEmail = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingEmail) throw ApiError.conflict('Email already in use');

    const batchDoc = await Batch.findById(batch).populate('program', 'department');
    const createdUser = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password: password || 'Student@123',
      role: 'student',
      userType: 'student',
      department: batchDoc?.program?.department || undefined,
      isActive: true,
    });
    linkedUserId = createdUser._id;
  }

  const suffix = Date.now().toString().slice(-6);
  const student = await Student.create({
    studentId: (studentId || `STU-${rollNumber.trim() || suffix}`).trim(),
    user: linkedUserId,
    batch,
    rollNumber: rollNumber.trim(),
    admissionNumber: (admissionNumber || `ADM-${rollNumber.trim() || suffix}`).trim(),
    admissionDate: admissionDate || new Date(),
    guardianName: guardianName?.trim() || undefined,
    guardianPhone: guardianPhone?.trim() || undefined,
    address: address?.trim() || undefined,
    bloodGroup: bloodGroup?.trim() || undefined,
    status: status || 'active',
  });

  const populated = await Student.findById(student._id)
    .populate('user', 'firstName lastName email profilePhoto')
    .populate({ path: 'batch', populate: { path: 'program', select: 'name code' } });

  res.status(201).json({ success: true, message: 'Student created successfully', data: { student: populated } });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!student) throw ApiError.notFound('Student not found');
  res.status(200).json({ success: true, message: 'Student updated', data: { student } });
});

// ─── Faculty ──────────────────────────────────────────────────────────────────

export const getAllFaculty = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department } = req.query;

  const filter = { ...buildSearchFilter(search, ['facultyId', 'specialization']) };
  if (department) filter.department = department;

  const [faculty, total] = await Promise.all([
    Faculty.find(filter)
      .populate('user', 'firstName lastName email profilePhoto designation')
      .populate('department', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Faculty.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(faculty, total, page, limit) });
});

export const getFacultyById = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id)
    .populate('user', 'firstName lastName email profilePhoto designation joiningDate')
    .populate('department', 'name code');

  if (!faculty) throw ApiError.notFound('Faculty not found');
  res.status(200).json({ success: true, data: { faculty } });
});

export const createFaculty = asyncHandler(async (req, res) => {
  const { user: userId, firstName, lastName, email, password, department, designation, facultyId, specialization, experience } = req.body;

  let linkedUserId = userId;
  if (!linkedUserId) {
    if (!firstName || !lastName || !email || !department) {
      throw ApiError.badRequest('First name, last name, email, and department are required');
    }
    const existingEmail = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingEmail) throw ApiError.conflict('Email already in use');

    const createdUser = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password: password || 'Faculty@123',
      role: 'faculty',
      userType: 'faculty',
      department,
      employeeId: facultyId?.trim() || undefined,
      designation: designation?.trim() || undefined,
      isActive: true,
    });
    linkedUserId = createdUser._id;
  }

  const faculty = await Faculty.create({
    facultyId: (facultyId || `FAC-${Date.now().toString().slice(-6)}`).trim(),
    user: linkedUserId,
    department,
    specialization: specialization?.trim() || undefined,
    experience: experience ? Number(experience) : 0,
  });

  const populated = await Faculty.findById(faculty._id)
    .populate('user', 'firstName lastName email profilePhoto designation')
    .populate('department', 'name code');

  res.status(201).json({ success: true, message: 'Faculty created successfully', data: { faculty: populated } });
});

export const updateFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!faculty) throw ApiError.notFound('Faculty not found');
  res.status(200).json({ success: true, message: 'Faculty updated', data: { faculty } });
});

// ─── Courses ──────────────────────────────────────────────────────────────────

export const getAllCourses = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, type, isActive } = req.query;

  const filter = { ...buildSearchFilter(search, ['code', 'name']) };
  if (department) filter.department = department;
  if (type) filter.type = type;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate('department', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ code: 1 }),
    Course.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(courses, total, page, limit) });
});

export const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('department', 'name code');
  if (!course) throw ApiError.notFound('Course not found');
  res.status(200).json({ success: true, data: { course } });
});

export const createCourse = asyncHandler(async (req, res) => {
  if (await Course.findOne({ code: req.body.code?.toUpperCase() })) {
    throw ApiError.conflict('Course code already exists');
  }
  const course = await Course.create(req.body);
  res.status(201).json({ success: true, message: 'Course created', data: { course } });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!course) throw ApiError.notFound('Course not found');
  res.status(200).json({ success: true, message: 'Course updated', data: { course } });
});

// ─── Batches ──────────────────────────────────────────────────────────────────

export const getAllBatches = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, program, isActive } = req.query;

  const filter = { ...buildSearchFilter(search, ['name']) };
  if (program) filter.program = program;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .populate('program', 'name code')
      .populate('academicYear', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ startYear: -1 }),
    Batch.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(batches, total, page, limit) });
});

export const getBatchById = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id)
    .populate('program', 'name code department')
    .populate('academicYear', 'name isCurrent');

  if (!batch) throw ApiError.notFound('Batch not found');
  res.status(200).json({ success: true, data: { batch } });
});

export const createBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.create(req.body);
  res.status(201).json({ success: true, message: 'Batch created', data: { batch } });
});

export const updateBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!batch) throw ApiError.notFound('Batch not found');
  res.status(200).json({ success: true, message: 'Batch updated', data: { batch } });
});

// ─── Regulations ──────────────────────────────────────────────────────────────

export const getAllRegulations = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, isActive } = req.query;

  const filter = { ...buildSearchFilter(search, ['name']) };
  if (department) filter.department = department;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [regulations, total] = await Promise.all([
    Regulation.find(filter).populate('department', 'name code').skip(skip).limit(limit).sort({ year: -1 }),
    Regulation.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(regulations, total, page, limit) });
});

export const getRegulationById = asyncHandler(async (req, res) => {
  const regulation = await Regulation.findById(req.params.id).populate('department', 'name code');
  if (!regulation) throw ApiError.notFound('Regulation not found');
  res.status(200).json({ success: true, data: { regulation } });
});

export const createRegulation = asyncHandler(async (req, res) => {
  const regulation = await Regulation.create(req.body);
  res.status(201).json({ success: true, message: 'Regulation created', data: { regulation } });
});

export const updateRegulation = asyncHandler(async (req, res) => {
  const regulation = await Regulation.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!regulation) throw ApiError.notFound('Regulation not found');
  res.status(200).json({ success: true, message: 'Regulation updated', data: { regulation } });
});

// ─── Programs ─────────────────────────────────────────────────────────────────

export const getAllPrograms = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { search, department, isActive } = req.query;

  const filter = { ...buildSearchFilter(search, ['name', 'code', 'degree']) };
  if (department) filter.department = department;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [programs, total] = await Promise.all([
    Program.find(filter)
      .populate('department', 'name code')
      .populate('regulation', 'name year')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Program.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(programs, total, page, limit) });
});

export const getProgramById = asyncHandler(async (req, res) => {
  const program = await Program.findById(req.params.id)
    .populate('department', 'name code')
    .populate('regulation', 'name year');

  if (!program) throw ApiError.notFound('Program not found');
  res.status(200).json({ success: true, data: { program } });
});

export const createProgram = asyncHandler(async (req, res) => {
  if (await Program.findOne({ code: req.body.code?.toUpperCase() })) {
    throw ApiError.conflict('Program code already exists');
  }
  const program = await Program.create(req.body);
  res.status(201).json({ success: true, message: 'Program created', data: { program } });
});

export const updateProgram = asyncHandler(async (req, res) => {
  const program = await Program.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!program) throw ApiError.notFound('Program not found');
  res.status(200).json({ success: true, message: 'Program updated', data: { program } });
});

// ─── Academic Years ───────────────────────────────────────────────────────────

export const getAllAcademicYears = asyncHandler(async (req, res) => {
  const years = await AcademicYear.find().sort({ startDate: -1 });
  res.status(200).json({ success: true, data: years });
});

export const getAcademicYearById = asyncHandler(async (req, res) => {
  const year = await AcademicYear.findById(req.params.id);
  if (!year) throw ApiError.notFound('Academic year not found');
  res.status(200).json({ success: true, data: { year } });
});

export const createAcademicYear = asyncHandler(async (req, res) => {
  const year = await AcademicYear.create(req.body);
  res.status(201).json({ success: true, message: 'Academic year created', data: { year } });
});

export const updateAcademicYear = asyncHandler(async (req, res) => {
  const year = await AcademicYear.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!year) throw ApiError.notFound('Academic year not found');
  res.status(200).json({ success: true, message: 'Academic year updated', data: { year } });
});

// ─── Timetable ────────────────────────────────────────────────────────────────

export const getTimetable = asyncHandler(async (req, res) => {
  const { batch, semester, academicYear, faculty } = req.query;

  const filter = {};
  if (batch) filter.batch = batch;
  if (semester) filter.semester = Number(semester);
  if (academicYear) filter.academicYear = academicYear;
  if (faculty) filter.faculty = faculty;

  const entries = await Timetable.find(filter)
    .populate('course', 'code name')
    .populate({ path: 'faculty', populate: { path: 'user', select: 'firstName lastName' } })
    .populate('batch', 'name')
    .sort({ day: 1, period: 1 });

  res.status(200).json({ success: true, data: entries });
});

export const createTimetableEntry = asyncHandler(async (req, res) => {
  const entry = await Timetable.create(req.body);
  res.status(201).json({ success: true, message: 'Timetable entry created', data: { entry } });
});

export const updateTimetableEntry = asyncHandler(async (req, res) => {
  const entry = await Timetable.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!entry) throw ApiError.notFound('Timetable entry not found');
  res.status(200).json({ success: true, message: 'Timetable entry updated', data: { entry } });
});

export const deleteTimetableEntry = asyncHandler(async (req, res) => {
  const entry = await Timetable.findByIdAndDelete(req.params.id);
  if (!entry) throw ApiError.notFound('Timetable entry not found');
  res.status(200).json({ success: true, message: 'Timetable entry deleted' });
});

// ─── Lesson Plans ─────────────────────────────────────────────────────────────

export const getLessonPlans = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { faculty, course, batch, academicYear, semester } = req.query;

  const filter = {};
  if (faculty) filter.faculty = faculty;
  if (course) filter.course = course;
  if (batch) filter.batch = batch;
  if (academicYear) filter.academicYear = academicYear;
  if (semester) filter.semester = Number(semester);

  const [plans, total] = await Promise.all([
    LessonPlan.find(filter)
      .populate('course', 'code name')
      .populate({ path: 'faculty', populate: { path: 'user', select: 'firstName lastName' } })
      .populate('batch', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ unitNumber: 1 }),
    LessonPlan.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(plans, total, page, limit) });
});

export const getLessonPlanById = asyncHandler(async (req, res) => {
  const plan = await LessonPlan.findById(req.params.id)
    .populate('course', 'code name')
    .populate({ path: 'faculty', populate: { path: 'user', select: 'firstName lastName' } })
    .populate('batch', 'name');

  if (!plan) throw ApiError.notFound('Lesson plan not found');
  res.status(200).json({ success: true, data: { plan } });
});

export const createLessonPlan = asyncHandler(async (req, res) => {
  const plan = await LessonPlan.create(req.body);
  res.status(201).json({ success: true, message: 'Lesson plan created', data: { plan } });
});

export const updateLessonPlan = asyncHandler(async (req, res) => {
  const plan = await LessonPlan.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!plan) throw ApiError.notFound('Lesson plan not found');
  res.status(200).json({ success: true, message: 'Lesson plan updated', data: { plan } });
});

// ─── Attendance ───────────────────────────────────────────────────────────────

export const getAttendance = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { batch, course, faculty, date, academicYear } = req.query;

  const filter = {};
  if (batch) filter.batch = batch;
  if (course) filter.course = course;
  if (faculty) filter.faculty = faculty;
  if (date) filter.date = new Date(date);
  if (academicYear) filter.academicYear = academicYear;

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate('course', 'code name')
      .populate('batch', 'name')
      .populate({ path: 'faculty', populate: { path: 'user', select: 'firstName lastName' } })
      .skip(skip)
      .limit(limit)
      .sort({ date: -1 }),
    Attendance.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(records, total, page, limit) });
});

async function syncAbsentLogs(record, markedByUserId) {
  if (!record || !Array.isArray(record.records)) return;
  const absentStudents = record.records.filter((r) => r.status === 'absent');
  for (const item of absentStudents) {
    await StudentAbsenceLog.findOneAndUpdate(
      {
        student: item.student,
        date: record.date,
        course: record.course,
        period: record.period,
      },
      {
        $setOnInsert: {
          student: item.student,
          attendance: record._id,
          course: record.course,
          batch: record.batch,
          date: record.date,
          period: record.period,
          markedBy: markedByUserId,
          status: 'pending_reason',
        },
      },
      { upsert: true, new: true }
    );

    const studentDoc = await Student.findById(item.student).select('user');
    if (studentDoc?.user) {
      await AuditLog.create({
        action: 'MARKED_ABSENT',
        entity: 'Attendance',
        entityId: record._id,
        performedBy: studentDoc.user,
        newData: { date: record.date, period: record.period, course: record.course },
      }).catch(() => {});
    }
  }
}

export const createAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.create(req.body);
  await syncAbsentLogs(record, req.user?._id);
  res.status(201).json({ success: true, message: 'Attendance recorded', data: { record } });
});

export const updateAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!record) throw ApiError.notFound('Attendance record not found');
  await syncAbsentLogs(record, req.user?._id);
  res.status(200).json({ success: true, message: 'Attendance updated', data: { record } });
});

// ─── Assessments ──────────────────────────────────────────────────────────────

export const getAssessments = asyncHandler(async (req, res) => {
  const { skip, limit, page } = getPagination(req.query);
  const { batch, course, faculty, academicYear, semester, type } = req.query;

  const filter = {};
  if (batch) filter.batch = batch;
  if (course) filter.course = course;
  if (faculty) filter.faculty = faculty;
  if (academicYear) filter.academicYear = academicYear;
  if (semester) filter.semester = Number(semester);
  if (type) filter.type = type;

  const [assessments, total] = await Promise.all([
    Assessment.find(filter)
      .populate('course', 'code name')
      .populate('batch', 'name')
      .populate({ path: 'faculty', populate: { path: 'user', select: 'firstName lastName' } })
      .skip(skip)
      .limit(limit)
      .sort({ date: -1 }),
    Assessment.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, ...paginatedResponse(assessments, total, page, limit) });
});

export const getAssessmentById = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id)
    .populate('course', 'code name')
    .populate('batch', 'name');

  if (!assessment) throw ApiError.notFound('Assessment not found');
  res.status(200).json({ success: true, data: { assessment } });
});

export const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.create(req.body);
  res.status(201).json({ success: true, message: 'Assessment created', data: { assessment } });
});

export const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!assessment) throw ApiError.notFound('Assessment not found');
  res.status(200).json({ success: true, message: 'Assessment updated', data: { assessment } });
});

// ─── Mark Entries ─────────────────────────────────────────────────────────────

export const getMarkEntries = asyncHandler(async (req, res) => {
  const { assessment, student } = req.query;

  const filter = {};
  if (assessment) filter.assessment = assessment;
  if (student) filter.student = student;

  if (req.user.role === 'student') {
    const stu = await Student.findOne({ user: req.user._id }).select('_id');
    if (!stu) return res.status(200).json({ success: true, data: [] });
    filter.student = stu._id;
  } else if (req.user.role === 'parent') {
    const par = await Parent.findOne({ user: req.user._id }).select('students');
    filter.student = { $in: par?.students || [] };
  }

  const entries = await MarkEntry.find(filter)
    .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName' } })
    .populate('assessment', 'name maxMarks type');

  res.status(200).json({ success: true, data: entries });
});

export const upsertMarkEntry = asyncHandler(async (req, res) => {
  const { assessment, student, ...rest } = req.body;
  const entry = await MarkEntry.findOneAndUpdate(
    { assessment, student },
    { $set: { assessment, student, ...rest } },
    { upsert: true, new: true, runValidators: true }
  );
  res.status(200).json({ success: true, message: 'Mark entry saved', data: { entry } });
});
