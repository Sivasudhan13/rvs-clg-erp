import StudyMaterial from '../models/StudyMaterial.js';
import Assignment from '../models/Assignment.js';
import Student from '../models/Student.js';
import QuestionBank from '../models/QuestionBank.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── Study Materials (Notes & Faculty Video Links) ───────────────

export const getStudyMaterials = asyncHandler(async (req, res) => {
  const { course, batch, type } = req.query;
  const filter = {};
  if (course) filter.course = course;
  if (batch) filter.batch = batch;
  if (type) filter.type = type;

  if (req.user.role === 'student') {
    filter.isPublished = true;
  }

  const materials = await StudyMaterial.find(filter)
    .populate('course', 'code name type')
    .populate('batch', 'name')
    .populate('uploadedBy', 'firstName lastName role')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { materials },
  });
});

export const createStudyMaterial = asyncHandler(async (req, res) => {
  const { title, description, type, course, batch, semester, unit, url, isPublished } = req.body;
  if (!title || !course || !url) {
    throw ApiError.badRequest('Title, course, and URL/link are required');
  }

  const material = await StudyMaterial.create({
    title,
    description,
    type: type || 'note',
    course,
    batch: batch || undefined,
    semester: semester ? Number(semester) : undefined,
    unit: unit || 'Unit 1',
    url,
    uploadedBy: req.user._id,
    isPublished: isPublished !== undefined ? isPublished : true,
  });

  const populated = await StudyMaterial.findById(material._id)
    .populate('course', 'code name type')
    .populate('batch', 'name')
    .populate('uploadedBy', 'firstName lastName role');

  res.status(201).json({
    success: true,
    message: 'Study material added successfully',
    data: { material: populated },
  });
});

export const deleteStudyMaterial = asyncHandler(async (req, res) => {
  const material = await StudyMaterial.findByIdAndDelete(req.params.id);
  if (!material) {
    throw ApiError.notFound('Study material not found');
  }
  res.status(200).json({
    success: true,
    message: 'Study material deleted',
  });
});

// ─── Assignments & Student Submissions ───────────────────────────

export const getAssignments = asyncHandler(async (req, res) => {
  const { course, batch } = req.query;
  const filter = {};
  if (course) filter.course = course;
  if (batch) filter.batch = batch;
  if (req.user.role === 'student') {
    filter.isPublished = true;
  }

  const assignments = await Assignment.find(filter)
    .populate('course', 'code name')
    .populate('batch', 'name')
    .populate('createdBy', 'firstName lastName')
    .populate('submissions.student', 'registerNumber rollNumber user')
    .sort({ dueDate: 1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { assignments },
  });
});

export const createAssignment = asyncHandler(async (req, res) => {
  const { title, description, course, batch, semester, dueDate, maxMarks, attachmentUrl } = req.body;
  if (!title || !course || !dueDate) {
    throw ApiError.badRequest('Title, course, and due date are required');
  }

  const assignment = await Assignment.create({
    title,
    description,
    course,
    batch: batch || undefined,
    semester: semester ? Number(semester) : undefined,
    dueDate,
    maxMarks: maxMarks ? Number(maxMarks) : 10,
    attachmentUrl,
    createdBy: req.user._id,
  });

  const populated = await Assignment.findById(assignment._id)
    .populate('course', 'code name')
    .populate('batch', 'name')
    .populate('createdBy', 'firstName lastName');

  res.status(201).json({
    success: true,
    message: 'Assignment created successfully',
    data: { assignment: populated },
  });
});

export const submitAssignment = asyncHandler(async (req, res) => {
  const { submissionUrl, notes } = req.body;
  if (!submissionUrl) {
    throw ApiError.badRequest('Submission URL or link is required');
  }

  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    throw ApiError.notFound('Assignment not found');
  }

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw ApiError.badRequest('Student profile not found for this account');
  }

  const existingIdx = assignment.submissions.findIndex(
    (s) => s.student.toString() === student._id.toString()
  );

  if (existingIdx >= 0) {
    assignment.submissions[existingIdx].submissionUrl = submissionUrl;
    assignment.submissions[existingIdx].notes = notes;
    assignment.submissions[existingIdx].submittedAt = new Date();
  } else {
    assignment.submissions.push({
      student: student._id,
      submissionUrl,
      notes,
      submittedAt: new Date(),
      status: 'submitted',
    });
  }

  await assignment.save();

  res.status(200).json({
    success: true,
    message: 'Assignment submitted successfully',
    data: { assignment },
  });
});

export const gradeAssignmentSubmission = asyncHandler(async (req, res) => {
  const { marks, feedback } = req.body;
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    throw ApiError.notFound('Assignment not found');
  }

  const sub = assignment.submissions.id(req.params.subId);
  if (!sub) {
    throw ApiError.notFound('Submission not found');
  }

  sub.marks = marks !== undefined ? Number(marks) : sub.marks;
  sub.feedback = feedback !== undefined ? feedback : sub.feedback;
  sub.status = 'graded';
  await assignment.save();

  res.status(200).json({
    success: true,
    message: 'Submission graded successfully',
    data: { assignment },
  });
});

// ─── Question Bank (IAT-1, IAT-2, Model, ESE) ─────────────────────

export const getQuestions = asyncHandler(async (req, res) => {
  const { course, examType, unit, part } = req.query;
  const filter = {};
  if (course) filter.course = course;
  if (examType) filter.examType = examType;
  if (unit) filter.unit = unit;
  if (part) filter.part = part;

  if (req.user.role === 'student') {
    filter.isPublishedToStudents = true;
  }

  const questions = await QuestionBank.find(filter)
    .populate('course', 'code name')
    .populate('createdBy', 'firstName lastName role')
    .sort({ examType: 1, part: 1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { questions },
  });
});

export const createQuestion = asyncHandler(async (req, res) => {
  const {
    course,
    examType,
    unit,
    part,
    marks,
    bloomLevel,
    courseOutcome,
    questionText,
    answerKey,
    isPublishedToStudents,
  } = req.body;

  if (!course || !questionText) {
    throw ApiError.badRequest('Course and question text are required');
  }

  const question = await QuestionBank.create({
    course,
    examType: examType || 'IAT-1',
    unit: unit || 'Unit 1',
    part: part || 'Part A (2 Marks)',
    marks: marks ? Number(marks) : 2,
    bloomLevel: bloomLevel || 'K2',
    courseOutcome: courseOutcome || 'CO1',
    questionText,
    answerKey,
    createdBy: req.user._id,
    isPublishedToStudents: Boolean(isPublishedToStudents),
  });

  const populated = await QuestionBank.findById(question._id)
    .populate('course', 'code name')
    .populate('createdBy', 'firstName lastName role');

  res.status(201).json({
    success: true,
    message: 'Question added to Question Bank',
    data: { question: populated },
  });
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const q = await QuestionBank.findByIdAndDelete(req.params.id);
  if (!q) throw ApiError.notFound('Question not found');
  res.status(200).json({ success: true, message: 'Question deleted' });
});
