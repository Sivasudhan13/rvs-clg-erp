import { z } from 'zod';

// ─── Academic Year ───────────────────────────────────────────────────────────
export const createAcademicYearSchema = z.object({
  name: z.string().min(1, 'Academic year name is required').trim(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  isCurrent: z.boolean().optional(),
});

export const updateAcademicYearSchema = z.object({
  name: z.string().min(1).trim().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
});

// ─── Regulation ───────────────────────────────────────────────────────────────
export const createRegulationSchema = z.object({
  name: z.string().min(1, 'Regulation name is required').trim(),
  year: z.number({ required_error: 'Year is required' }),
  department: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateRegulationSchema = z.object({
  name: z.string().min(1).trim().optional(),
  year: z.number().optional(),
  department: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

// ─── Program ──────────────────────────────────────────────────────────────────
export const createProgramSchema = z.object({
  name: z.string().min(1, 'Program name is required').trim(),
  code: z.string().min(1, 'Program code is required').trim().toUpperCase(),
  department: z.string().min(1, 'Department is required'),
  degree: z.string().optional(),
  duration: z.number().default(4),
  regulation: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateProgramSchema = z.object({
  name: z.string().min(1).trim().optional(),
  code: z.string().min(1).trim().toUpperCase().optional(),
  department: z.string().optional(),
  degree: z.string().optional(),
  duration: z.number().optional(),
  regulation: z.string().optional(),
  isActive: z.boolean().optional(),
});

// ─── Batch ────────────────────────────────────────────────────────────────────
export const createBatchSchema = z.object({
  name: z.string().min(1, 'Batch name is required').trim(),
  program: z.string().min(1, 'Program is required'),
  academicYear: z.string().optional(),
  startYear: z.number({ required_error: 'Start year is required' }),
  endYear: z.number({ required_error: 'End year is required' }),
  currentSemester: z.number().default(1),
  isActive: z.boolean().optional(),
});

export const updateBatchSchema = z.object({
  name: z.string().min(1).trim().optional(),
  program: z.string().optional(),
  academicYear: z.string().optional(),
  startYear: z.number().optional(),
  endYear: z.number().optional(),
  currentSemester: z.number().optional(),
  isActive: z.boolean().optional(),
});

// ─── Course ───────────────────────────────────────────────────────────────────
export const createCourseSchema = z.object({
  code: z.string().min(1, 'Course code is required').trim().toUpperCase(),
  name: z.string().min(1, 'Course name is required').trim(),
  department: z.string().optional(),
  credits: z.number().default(3),
  type: z.enum(['theory', 'lab', 'elective']).default('theory'),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateCourseSchema = z.object({
  code: z.string().min(1).trim().toUpperCase().optional(),
  name: z.string().min(1).trim().optional(),
  department: z.string().optional(),
  credits: z.number().optional(),
  type: z.enum(['theory', 'lab', 'elective']).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

// ─── ProgramCourse ─────────────────────────────────────────────────────────────
export const createProgramCourseSchema = z.object({
  program: z.string().min(1, 'Program is required'),
  course: z.string().min(1, 'Course is required'),
  semester: z.number({ required_error: 'Semester is required' }),
  regulation: z.string().optional(),
  isElective: z.boolean().optional(),
});

export const updateProgramCourseSchema = z.object({
  program: z.string().optional(),
  course: z.string().optional(),
  semester: z.number().optional(),
  regulation: z.string().optional(),
  isElective: z.boolean().optional(),
});

export const bulkProgramCourseSchema = z.array(createProgramCourseSchema);

// ─── Section ───────────────────────────────────────────────────────────────────
export const createSectionSchema = z.object({
  name: z.string().min(1, 'Section name is required').trim(),
  batchId: z.string().optional(),
  departmentId: z.string().optional(),
  capacity: z.number().default(60),
  isActive: z.boolean().optional(),
});

export const updateSectionSchema = z.object({
  name: z.string().min(1).trim().optional(),
  batchId: z.string().optional(),
  departmentId: z.string().optional(),
  capacity: z.number().optional(),
  isActive: z.boolean().optional(),
});
