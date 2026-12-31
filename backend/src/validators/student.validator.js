import { z } from 'zod';

// Nested user object used when creating a brand-new student User inline.
const studentUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().min(1, 'Last name is required').trim(),
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional(),
  department: z.string().optional(),
  prefix: z.string().optional(),
});

export const createStudentSchema = z.object({
  user: studentUserSchema.optional(),
  userId: z.string().optional(),
  studentId: z.string().optional(),
  batch: z.string().min(1, 'Batch is required'),
  rollNumber: z.string().min(1, 'Roll number is required').trim(),
  admissionNumber: z.string().optional(),
  admissionDate: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  section: z.string().optional(),
  status: z
    .enum(['active', 'inactive', 'graduated', 'dropped'])
    .optional()
    .default('active'),
});

export const updateStudentSchema = z.object({
  batch: z.string().optional(),
  rollNumber: z.string().min(1).trim().optional(),
  admissionNumber: z.string().optional(),
  admissionDate: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  section: z.string().optional(),
  status: z.enum(['active', 'inactive', 'graduated', 'dropped']).optional(),
  currentSemester: z.number().int().min(1).optional(),
});

export const promoteStudentSchema = z.object({
  targetSemester: z.number().int().min(1, 'Target semester must be a positive integer'),
});

export const bulkPromoteSchema = z.object({
  studentIds: z.array(z.string()),
  targetSemester: z.number().int().min(1, 'Target semester must be a positive integer'),
});
